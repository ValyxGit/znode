import { StrictMode } from 'react';
import { Type } from '@sinclair/typebox';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defineComponent } from './defineComponent';
import { displayProps, fieldProps } from './props';

const meta = { description: 'Test component.', llm: false };

/** Atom: a text field. */
const TextAtom = defineComponent({
  name: 'TextAtom',
  tier: 'atom',
  category: 'field',
  valueSchema: Type.String({ maxLength: 5 }),
  propsSchema: fieldProps(Type.String(), { placeholder: Type.Optional(Type.String()) }),
  meta,
  render: ({ props, ctx: { emit } }) => (
    <input
      aria-label={props.label ?? props.fieldName}
      defaultValue={props.value ?? ''}
      onChange={(event) => emit(event.currentTarget.value)}
    />
  ),
});

/** Molecule: composes TextAtom and passes its props through (so a test can make the atom's props invalid). */
const PairMolecule = defineComponent({
  name: 'PairMolecule',
  tier: 'molecule',
  category: 'field',
  valueSchema: Type.Object({ text: Type.String() }),
  propsSchema: fieldProps(Type.Object({ text: Type.String() }), {
    atomLabel: Type.Optional(Type.Unknown()),
  }),
  meta,
  render: ({ props, ctx: { emit, child } }) => (
    <TextAtom
      // Forwarded as-is so tests can send the atom an invalid label.
      {...({ label: props.atomLabel } as { label?: string })}
      {...child<string>('text', (text) => emit({ text }))}
    />
  ),
});

/** Organism: composes PairMolecule. */
const FormOrganism = defineComponent({
  name: 'FormOrganism',
  tier: 'organism',
  category: 'field',
  valueSchema: Type.Object({ pair: Type.Object({ text: Type.String() }) }),
  propsSchema: fieldProps(Type.Object({ pair: Type.Object({ text: Type.String() }) }), {
    atomLabel: Type.Optional(Type.Unknown()),
  }),
  meta,
  render: ({ props, ctx: { emit, child } }) => (
    <PairMolecule atomLabel={props.atomLabel} {...child<{ text: string }>('pair', (pair) => emit({ pair }))} />
  ),
});

/** Atom: shows something the user can point at. */
const PointAtom = defineComponent({
  name: 'PointAtom',
  tier: 'atom',
  category: 'display',
  propsSchema: displayProps({}),
  meta,
  render: ({ ctx: { select } }) => (
    <button onClick={() => select({ text: 'Cell A1', anchorId: 'anchor' })} onBlur={() => select(null)}>
      Point
    </button>
  ),
});

/** Molecule: a field that shows PointAtom, wired like any other child. */
const PointMolecule = defineComponent({
  name: 'PointMolecule',
  tier: 'molecule',
  category: 'field',
  valueSchema: Type.String(),
  propsSchema: fieldProps(Type.String(), {}),
  meta,
  render: ({ ctx: { child } }) => {
    const { onChange, onError } = child('point', () => {
      throw new Error('a selection is not a value');
    });
    return <PointAtom onChange={onChange} onError={onError} />;
  },
});

const Boom = defineComponent({
  name: 'Boom',
  tier: 'atom',
  category: 'display',
  propsSchema: displayProps({ label: Type.String() }),
  meta,
  render: () => {
    throw new Error('kaboom');
  },
});

describe('defineComponent', () => {
  it('reports invalid props once through onError and renders nothing, without throwing', () => {
    const onError = vi.fn();
    const { container, rerender } = render(
      <StrictMode>
        {/* @ts-expect-error fieldName is required */}
        <TextAtom label="Company" onError={onError} />
      </StrictMode>,
    );

    expect(container).toBeEmptyDOMElement();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith({
      component: 'TextAtom',
      componentChain: ['TextAtom'],
      kind: 'props',
      path: '/fieldName',
      message: 'Missing the required prop "fieldName".',
    });

    rerender(
      <StrictMode>
        {/* @ts-expect-error fieldName is required */}
        <TextAtom label="Company" onError={onError} />
      </StrictMode>,
    );
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('rejects props that are not in the schema', () => {
    const onError = vi.fn();
    // @ts-expect-error `title` is not a prop: the naming table says `label`
    render(<TextAtom fieldName="company" title="Company" onError={onError} />);
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({
        fieldName: 'company',
        kind: 'props',
        path: '/title',
        message: expect.stringMatching(/^Unknown prop "title"\. Allowed: fieldName, label, /),
      }),
    );
  });

  it('reports a validateProps problem like invalid props, and only once the schema passes', () => {
    const validateProps = vi.fn((props: { label: string }) =>
      props.label === 'bad' ? { path: '/label', message: 'Not this one.' } : null,
    );
    const Checked = defineComponent({
      name: 'Checked',
      tier: 'atom',
      category: 'display',
      propsSchema: displayProps({ label: Type.String() }),
      meta,
      validateProps,
      render: ({ props }) => <p>{props.label}</p>,
    });
    const onError = vi.fn();

    const { container, rerender } = render(<Checked label="bad" onError={onError} />);
    expect(container).toBeEmptyDOMElement();
    expect(onError).toHaveBeenCalledWith({
      component: 'Checked',
      componentChain: ['Checked'],
      kind: 'props',
      path: '/label',
      message: 'Not this one.',
    });

    rerender(<Checked label="good" onError={onError} />);
    expect(screen.getByText('good')).toBeInTheDocument();

    validateProps.mockClear();
    // @ts-expect-error label must be a string: the schema fails first, so validateProps never sees it
    rerender(<Checked label={7} onError={onError} />);
    expect(validateProps).not.toHaveBeenCalled();
    expect(onError).toHaveBeenLastCalledWith(expect.objectContaining({ kind: 'props', path: '/label' }));
  });

  it('reports render errors as runtime errors, renders nothing and keeps the rest of the card alive', () => {
    const onError = vi.fn();
    // React (dev) rethrows caught render errors to window and logs them; keep the test output clean.
    const swallow = (event: Event) => event.preventDefault();
    window.addEventListener('error', swallow);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <div>
        <Boom label="Summary" onError={onError} />
        <p>Still here</p>
      </div>,
    );
    expect(screen.getByText('Still here')).toBeInTheDocument();
    expect(screen.getByText('Still here').parentElement?.childElementCount).toBe(1);
    expect(onError).toHaveBeenCalledWith({
      component: 'Boom',
      componentChain: ['Boom'],
      kind: 'runtime',
      path: '/',
      message: 'kaboom',
    });
    vi.mocked(console.error).mockRestore();
    window.removeEventListener('error', swallow);
  });

  it('bubbles a nested error through three levels with the full component chain', () => {
    const onError = vi.fn();
    render(<FormOrganism fieldName="contact" atomLabel={42} onError={onError} />);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith({
      fieldName: 'contact',
      component: 'TextAtom',
      componentChain: ['FormOrganism', 'PairMolecule', 'TextAtom'],
      kind: 'props',
      path: '/label',
      message: '"label" must be text, not number 42.',
    });
  });

  it('emits the full value through every level, keyed by the outer fieldName', async () => {
    const onChange = vi.fn();
    render(<FormOrganism fieldName="contact" onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), 'Hi');
    expect(onChange).toHaveBeenLastCalledWith({
      fieldName: 'contact',
      component: 'FormOrganism',
      value: { pair: { text: 'Hi' } },
      trigger: 'input',
      valid: true,
    });
  });

  it('reports valid and issues from the value schema and `required`', async () => {
    const onChange = vi.fn();
    render(<TextAtom fieldName="code" required onChange={onChange} />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, 'abcdef');
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        value: 'abcdef',
        valid: false,
        issues: [{ path: '/', message: 'Expected string length less or equal to 5' }],
      }),
    );

    await userEvent.clear(input);
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: '', valid: false, issues: [{ path: '/', message: 'This field is required.' }] }),
    );
  });

  it('attaches its schemas and meta as statics', () => {
    expect(TextAtom.componentName).toBe('TextAtom');
    expect(TextAtom.tier).toBe('atom');
    expect(TextAtom.category).toBe('field');
    expect(TextAtom.propsSchema.properties.fieldName).toBeDefined();
    expect(TextAtom.valueSchema).toBeDefined();
    expect(TextAtom.meta.llm).toBe(false);
  });

  it('passes a selection up as the parent’s own, without it becoming a value', async () => {
    const onChange = vi.fn();
    render(<PointMolecule fieldName="sheet" required onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Point' }));
    await userEvent.tab();

    const event = { fieldName: 'sheet', component: 'PointMolecule', trigger: 'select', valid: true };
    expect(onChange.mock.calls).toEqual([
      [{ ...event, value: { text: 'Cell A1', anchorId: 'anchor' } }],
      [{ ...event, value: null }],
    ]);
  });
});

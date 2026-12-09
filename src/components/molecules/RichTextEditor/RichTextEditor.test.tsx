import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RichTextEditor } from './RichTextEditor';
import { fromEditorHtml, isBlankHtml, resolveVariables, textToHtml, toEditorHtml } from './richTextHtml';

const variables = [{ value: 'project', label: 'Project' }];

describe('richTextHtml', () => {
  it('turns plain text into escaped paragraphs and leaves HTML alone', () => {
    expect(textToHtml('a < b & c\n\nd\ne')).toBe('<p>a &lt; b &amp; c</p><p>d<br>e</p>');
    expect(textToHtml('Hello <b>team</b>')).toBe('Hello <b>team</b>');
    expect(textToHtml('<p>x</p>')).toBe('<p>x</p>');
    expect(textToHtml('  ')).toBe('');
  });

  it('round-trips known variables and keeps unknown ones as text', () => {
    const loaded = toEditorHtml('<p>For {{project}} and {{other}}</p>', variables);
    expect(loaded).toContain('<span data-type="variable" data-id="project" data-label="Project"></span>');
    expect(loaded).toContain('{{other}}');
    expect(
      fromEditorHtml(
        '<p>For <span data-type="variable" class="x" data-id="project" data-label="Project">{{Project}}</span></p>',
      ),
    ).toBe('<p>For {{project}}</p>');
  });

  it('resolves variables with escaped values', () => {
    expect(resolveVariables('<p>{{project}} {{missing}}</p>', { project: 'A & <B>' })).toBe(
      '<p>A &amp; &lt;B&gt; {{missing}}</p>',
    );
    expect(resolveVariables('For {{project}}', { project: 'A & B' }, false)).toBe('For A & B');
  });

  it('treats empty markup as blank', () => {
    expect(isBlankHtml('<p></p><p>&nbsp;</p>')).toBe(true);
    expect(isBlankHtml('<p>{{project}}</p>')).toBe(false);
  });
});

describe('RichTextEditor', () => {
  it('drops markup outside the schema', () => {
    render(<RichTextEditor fieldName="m" label="Body" value={'<p>Hi<script>alert(1)</script><img src=x></p>'} />);
    const editor = screen.getByRole('textbox', { name: 'Body' });
    expect(editor.querySelector('script, img')).toBeNull();
    expect(editor).toHaveTextContent('Hi');
  });

  it('applies a new revision once and commits it', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <RichTextEditor fieldName="m" value="First" revision={{ id: 'r1', value: 'Ignored' }} onChange={onChange} />,
    );
    expect(screen.getByRole('textbox')).toHaveTextContent('First');
    act(() => {
      rerender(
        <RichTextEditor fieldName="m" value="First" revision={{ id: 'r2', value: 'Second' }} onChange={onChange} />,
      );
    });
    expect(screen.getByRole('textbox')).toHaveTextContent('Second');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: '<p>Second</p>', trigger: 'commit' }));
    rerender(
      <RichTextEditor fieldName="m" value="First" revision={{ id: 'r2', value: 'Second' }} onChange={onChange} />,
    );
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('marks the revision as host-supplied', () => {
    expect(JSON.stringify(RichTextEditor.propsSchema.properties.revision)).toContain('"x-host":true');
  });
});

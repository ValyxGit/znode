import { Type, type TSchema } from '@sinclair/typebox';
import { Value } from '@sinclair/typebox/value';
import { describe, expect, it } from 'vitest';
import { hostSupplied, IsoDateString, sensitive } from './props';
import { propPath, propsErrorMessage } from './propsErrorMessage';

function messageFor(schema: TSchema, data: unknown): string {
  const first = Value.Errors(schema, data).First();
  if (!first) throw new Error('expected the data to be invalid');
  return propsErrorMessage(first, schema);
}

const Option = Type.Object(
  { value: Type.String({ minLength: 1 }), label: Type.String() },
  { additionalProperties: false },
);

const Props = Type.Object(
  {
    fieldName: Type.String({ minLength: 1 }),
    options: Type.Array(Option, { minItems: 1, maxItems: 3 }),
    tone: Type.Optional(Type.Union([Type.Literal('neutral'), Type.Literal('danger')])),
    start: Type.Optional(IsoDateString),
    href: Type.Optional(Type.String({ pattern: '^/[a-z]+$' })),
    count: Type.Optional(Type.Integer({ minimum: 1 })),
    source: Type.Optional(
      Type.Union([
        Type.Object({ kind: Type.Literal('saved'), credential: Type.String() }, { additionalProperties: false }),
        Type.Object(
          { kind: Type.Literal('new'), username: Type.String(), password: Type.String() },
          { additionalProperties: false },
        ),
      ]),
    ),
    downloadUrl: Type.Optional(Type.String(hostSupplied)),
  },
  { additionalProperties: false },
);

const valid = { fieldName: 'period', options: [{ value: 'q1', label: 'Q1' }] };

describe('propPath', () => {
  it('writes a JSON pointer the way the JSON reads', () => {
    expect(propPath('/options/2/label')).toBe('options[2].label');
    expect(propPath('/upload/href')).toBe('upload.href');
    expect(propPath('')).toBe('');
  });
});

describe('propsErrorMessage', () => {
  it('names a missing prop, at the top and inside a list', () => {
    expect(messageFor(Props, { options: valid.options })).toBe('Missing the required prop "fieldName".');
    expect(messageFor(Props, { ...valid, options: [{ label: 'Q1' }] })).toBe(
      '"options[0]" is missing the required "value".',
    );
  });

  it('names an unknown prop and lists the allowed ones, without host-only props', () => {
    const message = messageFor(Props, { ...valid, title: 'Period' });
    expect(message).toBe('Unknown prop "title". Allowed: fieldName, options, tone, start, href, count, source.');
    expect(message).not.toContain('downloadUrl');
    expect(messageFor(Props, { ...valid, options: [{ value: 'q1', label: 'Q1', id: 1 }] })).toBe(
      '"options[0]" has an unknown key "id". Allowed: value, label.',
    );
  });

  it('says what type was expected and what came', () => {
    expect(messageFor(Props, { ...valid, fieldName: 7 })).toBe('"fieldName" must be text, not number 7.');
    expect(messageFor(Props, { ...valid, options: 'Q1, Q2' })).toBe('"options" must be a list, not the text "Q1, Q2".');
    expect(messageFor(Props, { ...valid, count: 1.5 })).toBe('"count" must be a whole number, not number 1.5.');
  });

  it('lists the choices of a union of literals', () => {
    expect(messageFor(Props, { ...valid, tone: 'red' })).toBe(
      '"tone" must be one of "neutral", "danger", not the text "red".',
    );
  });

  it('describes the variant of a union of objects that came closest', () => {
    expect(messageFor(Props, { ...valid, source: { kind: 'new', username: 'ana' } })).toBe(
      '"source" is missing the required "password".',
    );
  });

  it('explains limits: length, items, pattern, format and range', () => {
    expect(messageFor(Props, { ...valid, fieldName: '' })).toBe('"fieldName" must not be empty.');
    expect(messageFor(Props, { ...valid, options: [] })).toBe('"options" needs at least 1 item.');
    expect(messageFor(Props, { ...valid, options: Array(4).fill(valid.options[0]) })).toBe(
      '"options" can have at most 3 items.',
    );
    expect(messageFor(Props, { ...valid, href: 'https://x' })).toBe(
      '"href" must match the pattern ^/[a-z]+$, not the text "https://x".',
    );
    expect(messageFor(Props, { ...valid, start: '16/12/2026' })).toBe(
      '"start" must be a date written YYYY-MM-DD, not the text "16/12/2026".',
    );
    expect(messageFor(Props, { ...valid, count: 0 })).toBe('"count" must be at least 1, not number 0.');
  });

  it('never repeats a host-only or sensitive value, also deep inside a host-only part', () => {
    const Private = Type.Object(
      {
        password: Type.Optional(Type.String({ ...sensitive, pattern: '^.{8,}$' })),
        upload: Type.Optional(
          Type.Object(
            {
              headers: Type.Optional(
                Type.Record(Type.String(), Type.String({ pattern: '^[ -~]*$' }), { ...hostSupplied }),
              ),
            },
            { additionalProperties: false },
          ),
        ),
        pin: Type.Optional(Type.String(sensitive)),
      },
      { additionalProperties: false },
    );
    const messages = [
      messageFor(Private, { password: 'hunter2' }),
      messageFor(Private, { pin: 482913 }),
      messageFor(Private, { upload: { headers: { 'X-Token': 'secret\u0001token' } } }),
    ];
    expect(messages).toEqual([
      '"password" must match the pattern ^.{8,}$, not a private value (not shown).',
      '"pin" must be text, not a number.',
      '"upload.headers.X-Token" must match the pattern ^[ -~]*$, not a private value (not shown).',
    ]);
    for (const message of messages) expect(message).not.toMatch(/hunter2|482913|secret/);
  });

  it('describes props that are not an object at all', () => {
    expect(messageFor(Props, null)).toBe('The props must be an object, not null.');
  });
});

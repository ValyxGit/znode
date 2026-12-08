#!/usr/bin/env node
/**
 * Creates minimal TypeBox schema files for atoms that lack one.
 */
import { readdirSync, existsSync, writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const atomsDir = path.join(root, 'src/chat-session/atoms');

for (const name of readdirSync(atomsDir)) {
  const dir = path.join(atomsDir, name);
  try {
    if (!readdirSync(dir).some((f) => f === `${name}.tsx`)) continue;
  } catch {
    continue;
  }
  const schemaFile = path.join(dir, `${name}.schema.ts`);
  if (!existsSync(schemaFile)) {
    writeFileSync(
      schemaFile,
      `import { Type, type Static } from '@sinclair/typebox';
import { DomPassthrough } from '@/chat-session/protocol/typebox-helpers';

export const ${name}PropsSchema = Type.Intersect([Type.Object({}), DomPassthrough]);
export type ${name}Props = Static<typeof ${name}PropsSchema>;
export const ${name}LlmPropsSchema = Type.Object({});
`,
    );
  }
  const indexFile = path.join(dir, 'index.ts');
  if (!existsSync(indexFile)) continue;
  const index = readFileSync(indexFile, 'utf8');
  if (!index.includes(`${name}PropsSchema`)) {
    writeFileSync(
      indexFile,
      `${index.trimEnd()}\nexport { ${name}PropsSchema, ${name}LlmPropsSchema } from './${name}.schema';\nexport type { ${name}Props } from './${name}.schema';\n`,
    );
  }
}

console.log('Atom schema files ensured.');

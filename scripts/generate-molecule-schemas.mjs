#!/usr/bin/env node
import { readdirSync, existsSync, writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'src/chat-session/molecules');
const SKIP = new Set(['index.ts', 'stories', 'buildChoiceListItems.tsx']);

for (const name of readdirSync(dir)) {
  if (SKIP.has(name)) continue;
  const folder = path.join(dir, name);
  try {
    if (!readdirSync(folder).some((f) => f === `${name}.tsx`)) continue;
  } catch {
    continue;
  }
  const schemaFile = path.join(folder, `${name}.schema.ts`);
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
  const indexFile = path.join(folder, 'index.ts');
  if (!existsSync(indexFile)) continue;
  const index = readFileSync(indexFile, 'utf8');
  if (!index.includes(`${name}PropsSchema`)) {
    writeFileSync(
      indexFile,
      `${index.trimEnd()}\nexport { ${name}PropsSchema, ${name}LlmPropsSchema } from './${name}.schema';\nexport type { ${name}Props } from './${name}.schema';\n`,
    );
  }
}
console.log('Molecule schema files ensured.');

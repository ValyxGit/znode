#!/usr/bin/env node
/**
 * Wraps default component export with validateChatProps via index re-export.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function wrapTier(tier) {
  const base = path.join(root, 'src/chat-session', tier);
  for (const name of readdirSync(base)) {
    if (name === 'stories' || name === 'index.ts') continue;
    const dir = path.join(base, name);
    const tsx = path.join(dir, `${name}.tsx`);
    const schema = path.join(dir, `${name}.schema.ts`);
    const index = path.join(dir, 'index.ts');
    if (!existsSync(tsx) || !existsSync(schema) || !existsSync(index)) continue;
    let src = readFileSync(tsx, 'utf8');
    const innerName = `${name}Inner`;
    if (!src.includes(`function ${name}Inner`)) {
      src = src.replace(new RegExp(`export function ${name}\\b`), `function ${name}Inner`);
      writeFileSync(tsx, src);
    }
    const indexSrc = `import { withValidatedProps } from '@/chat-session/protocol/withValidatedProps';
import { ${name}PropsSchema } from './${name}.schema';
import { ${name}Inner } from './${name}';

export const ${name} = withValidatedProps('${name}', ${name}PropsSchema, ${name}Inner);
export { ${name}PropsSchema, ${name}LlmPropsSchema } from './${name}.schema';
export type { ${name}Props } from './${name}.schema';
`;
    writeFileSync(index, indexSrc);
  }
}

wrapTier('atoms');
wrapTier('molecules');
console.log('Wrapped component exports with validation.');

#!/usr/bin/env node
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function restoreTier(tier) {
  const base = path.join(root, 'src/chat-session', tier);
  for (const name of readdirSync(base)) {
    const dir = path.join(base, name);
    const tsx = path.join(dir, `${name}.tsx`);
    const index = path.join(dir, 'index.ts');
    if (!existsSync(tsx) || !existsSync(index)) continue;
    let src = readFileSync(tsx, 'utf8');
    const inner = `${name}Inner`;
    if (src.includes(`function ${inner}`) || src.includes(`const ${inner}`)) {
      src = src.replaceAll(inner, name);
      src = src.replaceAll(`function ${name}(`, `function ${name}(`); // no-op safeguard
      writeFileSync(tsx, src);
    }
    writeFileSync(
      index,
      `export * from './${name}';\nexport { ${name}PropsSchema, ${name}LlmPropsSchema } from './${name}.schema';\nexport type { ${name}Props } from './${name}.schema';\n`,
    );
  }
}

restoreTier('atoms');
restoreTier('molecules');
console.log('Restored component names and index exports.');

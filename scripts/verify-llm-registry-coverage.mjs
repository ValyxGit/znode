#!/usr/bin/env node
/**
 * Ensures registries and LLM propsSchema cover exported organisms, LLM molecules, and chat atoms.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { blockLlmPropsSchemas } from './chat-blocks-llm-schemas.mjs';
import { organisms } from './chat-blocks-registry.mjs';
import { molecules as moleculeRegistry } from './chat-molecules-registry.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const llm = JSON.parse(readFileSync(path.join(root, 'schemas/chat-llm-metadata.json'), 'utf8'));
const hostAtoms = JSON.parse(readFileSync(path.join(root, 'schemas/chat-atoms-metadata.json'), 'utf8'));

let failed = false;

for (const org of organisms) {
  if (!blockLlmPropsSchemas[org.componentName]) {
    console.error(`Missing blockLlmPropsSchemas entry: ${org.componentName}`);
    failed = true;
  }
  const schemaPath = path.join(root, org.sourceFolder, `${org.componentName}.schema.ts`);
  if (!existsSync(schemaPath)) {
    console.error(`Missing TypeBox schema: ${schemaPath}`);
    failed = true;
  }
}

const organismsDir = path.join(root, 'src/chat-session/organisms');
for (const name of readdirSync(organismsDir)) {
  const folder = path.join(organismsDir, name);
  if (!existsSync(path.join(folder, `${name}.tsx`))) continue;
  if (!organisms.some((o) => o.componentName === name)) {
    console.error(`Organism not in chat-blocks-registry.mjs: ${name}`);
    failed = true;
  }
}

for (const m of moleculeRegistry) {
  const llmMol = llm.molecules?.find((x) => x.componentName === m.componentName);
  if (!llmMol) {
    console.error(`Molecule missing from chat-llm-metadata.json: ${m.componentName}`);
    failed = true;
  }
}

const atomIndex = readFileSync(path.join(root, 'src/chat-session/atoms/index.ts'), 'utf8');
const exportedAtoms = [...atomIndex.matchAll(/from '\.\/([^']+)'/g)].map((m) => m[1]);
const hostAtomNames = new Set(hostAtoms.atoms.map((a) => a.componentName));
for (const name of exportedAtoms) {
  if (!hostAtomNames.has(name)) {
    console.error(`Atom export missing from chat-atoms-metadata.json: ${name}`);
    failed = true;
  }
}

const blockNames = new Set((llm.blocks ?? []).map((b) => b.componentName));
for (const org of organisms) {
  if (!blockNames.has(org.componentName)) {
    console.error(`Organism missing from chat-llm-metadata.json blocks[]: ${org.componentName}`);
    failed = true;
  }
  const entry = (llm.blocks ?? []).find((b) => b.componentName === org.componentName);
  const props = entry?.propsSchema?.properties;
  if (!props || !Object.keys(props).length) {
    console.error(`Empty propsSchema.properties for block: ${org.componentName}`);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log('verify-llm-registry-coverage: OK');

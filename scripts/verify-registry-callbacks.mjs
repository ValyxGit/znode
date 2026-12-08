#!/usr/bin/env node
/**
 * Ensures chat-blocks-metadata outputs use callback names that exist as hostProps or documented outputs.
 */
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { organisms } from './chat-blocks-registry.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const metaPath = path.join(root, 'schemas', 'chat-blocks-metadata.json');
const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
const blocks = meta.organisms ?? meta.blocks ?? [];

const LEGACY = ['onChoose', 'onConfirm', 'onSend', 'onConnect'];
let failed = false;

for (const block of blocks) {
  const registry = organisms.find((o) => o.componentName === block.componentName);
  for (const out of block.outputs ?? []) {
    const cb = out.callback ?? out.event;
    if (LEGACY.includes(cb)) {
      console.error(`${block.componentName}: legacy output callback "${cb}"`);
      failed = true;
    }
    if (!/^on[A-Z]/.test(cb)) {
      console.error(`${block.componentName}: output "${cb}" must match ^on[A-Z]`);
      failed = true;
    }
  }
  if (registry?.sourceFolder) {
    const schemaPath = path.join(root, registry.sourceFolder, `${block.componentName}.schema.ts`);
    if (existsSync(schemaPath)) {
      const src = readFileSync(schemaPath, 'utf8');
      for (const out of block.outputs ?? []) {
        const cb = out.callback ?? out.event;
        if (!src.includes(`${cb}:`) && !src.includes(`'${cb}':`)) {
          console.error(`${block.componentName}: output "${cb}" not found in ${schemaPath}`);
          failed = true;
        }
      }
    }
  }
}

if (failed) process.exit(1);
console.log('verify-registry-callbacks: OK');

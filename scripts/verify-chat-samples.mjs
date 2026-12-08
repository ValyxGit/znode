#!/usr/bin/env node
/**
 * Validates schemas/samples against InteractionCardSpec and legacy callback names.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Value } from '@sinclair/typebox/value';
import { InteractionCardSpecSchema } from '../src/chat-session/protocol/schemas/interaction-card.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const samplesDir = path.join(root, 'schemas', 'samples');

const LEGACY_CALLBACKS = new Set(['onChoose', 'onConfirm', 'onSend', 'onConnect']);

function walkBlocks(blocks, fn) {
  for (const block of blocks) {
    fn(block);
    if (block.children?.length) walkBlocks(block.children, fn);
  }
}

let failed = false;

for (const file of readdirSync(samplesDir).filter(
  (f) => f.startsWith('agent-interaction-card') && f.endsWith('.json'),
)) {
  const full = path.join(samplesDir, file);
  const data = JSON.parse(readFileSync(full, 'utf8'));
  if (!Value.Check(InteractionCardSpecSchema, data)) {
    const err = [...Value.Errors(InteractionCardSpecSchema, data)][0];
    console.error(`[${file}] InteractionCardSpec: ${err?.path} ${err?.message}`);
    failed = true;
    continue;
  }
  walkBlocks(data.children, (block) => {
    const outputs = block.outputs ?? block.outputEvents ?? [];
    for (const name of outputs) {
      if (LEGACY_CALLBACKS.has(name)) {
        console.error(`[${file}] block ${block.blockId}: legacy output callback "${name}"`);
        failed = true;
      }
    }
  });
}

if (failed) process.exit(1);
console.log('verify-chat-samples: OK');

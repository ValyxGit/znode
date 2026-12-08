#!/usr/bin/env node
/**
 * Ensures organism/molecule *LlmPropsSchema TypeBox keys match chat-*-llm-schemas.mjs JSON.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { blockLlmPropsSchemas } from './chat-blocks-llm-schemas.mjs';
import { moleculeLlmPropsSchemas } from './chat-molecules-llm-schemas.mjs';
import { organisms } from './chat-blocks-registry.mjs';
import { molecules as moleculeRegistry } from './chat-molecules-registry.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseLlmPropKeysFromSchemaFile(schemaPath) {
  const src = readFileSync(schemaPath, 'utf8');
  const marker = 'LlmPropsSchema = Type.Object(';
  const start = src.indexOf(marker);
  if (start === -1) return [];

  let i = start + marker.length;
  let depth = 1;
  let body = '';
  while (i < src.length && depth > 0) {
    const c = src[i];
    if (c === '(') depth += 1;
    else if (c === ')') depth -= 1;
    else if (depth === 1) body += c;
    i += 1;
  }

  const keys = [];
  for (const line of body.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('//')) continue;
    const m = trimmed.match(/^['"]?([a-zA-Z@][\w'-]*)['"]?\s*:/);
    if (m) keys.push(m[1]);
  }

  return [...new Set(keys)].sort();
}

function keysFromJson(schema) {
  return Object.keys(schema?.properties ?? {}).sort();
}

let failed = false;

function compare(name, schemaPath, jsonSchema) {
  const tb = parseLlmPropKeysFromSchemaFile(schemaPath);
  const jk = keysFromJson(jsonSchema);
  if (JSON.stringify(tb) !== JSON.stringify(jk)) {
    console.error(`${name}: property keys mismatch TypeBox [${tb}] vs mjs [${jk}]`);
    failed = true;
  }
}

for (const org of organisms) {
  const schemaPath = path.join(root, org.sourceFolder, `${org.componentName}.schema.ts`);
  const json = blockLlmPropsSchemas[org.componentName];
  if (!json) {
    console.error(`Missing blockLlmPropsSchemas for organism: ${org.componentName}`);
    failed = true;
    continue;
  }
  compare(org.componentName, schemaPath, json);
}

for (const mol of moleculeRegistry) {
  const folder = mol.sourceFolder.startsWith('src/')
    ? mol.sourceFolder
    : `src/chat-session/molecules/${mol.componentName}`;
  const schemaPath = path.join(root, folder, `${mol.componentName}.schema.ts`);
  const json = moleculeLlmPropsSchemas[mol.componentName];
  if (!json) {
    console.error(`Missing moleculeLlmPropsSchemas for molecule: ${mol.componentName}`);
    failed = true;
    continue;
  }
  compare(mol.componentName, schemaPath, json);
}

if (failed) process.exit(1);
console.log('verify-llm-schema-parity: OK');

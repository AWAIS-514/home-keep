import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const featuresSrc = path.join(root, 'packages/features/src');

function walk(dir, cb) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, cb);
    else cb(full);
  }
}

walk(featuresSrc, (file) => {
  if (!file.includes(`${path.sep}components${path.sep}web-chrome${path.sep}types${path.sep}`)) return;
  if (!file.endsWith('.types.ts')) return;
  let text = fs.readFileSync(file, 'utf8');
  const ifaceMatch = text.match(/export interface (\w+)/);
  if (!ifaceMatch) return;
  const selfName = ifaceMatch[1];
  const typesDir = path.dirname(file);
  const siblings = fs
    .readdirSync(typesDir)
    .filter((f) => f.endsWith('.types.ts') && f !== path.basename(file));

  const needed = [];
  for (const s of siblings) {
    const name = fs
      .readFileSync(path.join(typesDir, s), 'utf8')
      .match(/export interface (\w+)/)?.[1];
    if (name && text.includes(name) && !text.includes(`from './${s.replace('.ts', '')}'`)) {
      if (name !== selfName) needed.push({ name, file: s.replace('.ts', '') });
    }
  }

  let header = '';
  if (text.includes('React.')) {
    header += `import type React from 'react';\n`;
  }
  for (const n of needed) {
    header += `import type { ${n.name} } from './${n.file}';\n`;
  }
  text = text.replace(/^import[^\n]+\n/gm, '');
  text = text.trimStart();
  if (header) text = `${header}\n${text}`;
  fs.writeFileSync(file, text.endsWith('\n') ? text : `${text}\n`);
});

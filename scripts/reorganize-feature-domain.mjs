/**
 * Move hooks/, types/, helpers/ per docs/folder-structure.md
 * - use-*.ts except use-*-view.ts -> hooks/
 * - *.types.ts -> types/
 * - *.helper.ts -> helpers/
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const featuresSrc = path.join(root, 'packages/features/src');

const DOMAIN_DIRS = fs
  .readdirSync(featuresSrc, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !['node_modules'].includes(d.name))
  .map((d) => path.join(featuresSrc, d.name));

const SKIP_FILES = new Set(['index.ts', 'native.ts', 'maintenance-templates.ts', 'language-options.ts']);

function isDomainRootFile(domainDir, file) {
  return path.dirname(file) === domainDir;
}

function moveFile(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  if (fs.existsSync(to)) return;
  fs.renameSync(from, to);
}

function listDomainFiles(domainDir) {
  const out = [];
  function walk(dir, rel = '') {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name === 'components') continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full, rel ? `${rel}/${e.name}` : e.name);
      else out.push({ full, rel: rel ? `${rel}/${e.name}` : e.name });
    }
  }
  walk(domainDir);
  return out;
}

function rewriteImportsInFile(filePath, domainDir, moves) {
  let text = fs.readFileSync(filePath, 'utf8');
  let changed = false;
  for (const [oldRel, newRel] of moves) {
    const patterns = [
      `from './${oldRel.replace(/\.ts$/, '')}'`,
      `from "./${oldRel.replace(/\.ts$/, '')}"`,
    ];
    const newBase = newRel.replace(/\.ts$/, '');
    const fileDir = path.dirname(filePath);
    let importPath = `./${newBase}`;
    if (path.dirname(filePath) !== domainDir) {
      const relFromFile = path
        .relative(fileDir, path.join(domainDir, newBase))
        .replace(/\\/g, '/');
      importPath = relFromFile.startsWith('.') ? relFromFile : `./${relFromFile}`;
    }
    for (const p of patterns) {
      const next = `from '${importPath}'`;
      if (text.includes(p)) {
        text = text.split(p).join(next);
        changed = true;
      }
    }
  }
  if (changed) fs.writeFileSync(filePath, text);
}

for (const domainDir of DOMAIN_DIRS) {
  const domainName = path.basename(domainDir);
  if (domainName === 'admin' || domainName === 'auth') continue;

  const moves = new Map();
  const files = listDomainFiles(domainDir).filter(({ full, rel }) => {
    if (rel.includes('/')) return false;
    const base = path.basename(full);
    if (SKIP_FILES.has(base)) return false;
    return true;
  });

  for (const { full, rel } of files) {
    const base = path.basename(full);
    if (base.match(/^use-.*\.ts$/) && !base.match(/^use-.*-view\.ts$/)) {
      const dest = path.join(domainDir, 'hooks', base);
      moveFile(full, dest);
      moves.set(base, path.join('hooks', base));
    } else if (base.endsWith('.types.ts')) {
      const dest = path.join(domainDir, 'types', base);
      moveFile(full, dest);
      moves.set(base, path.join('types', base));
    } else if (base.endsWith('.helper.ts')) {
      const dest = path.join(domainDir, 'helpers', base);
      moveFile(full, dest);
      moves.set(base, path.join('helpers', base));
    }
  }

  if (moves.size === 0) continue;

  const typesDir = path.join(domainDir, 'types');
  if (fs.existsSync(typesDir)) {
    const typeFiles = fs.readdirSync(typesDir).filter((f) => f.endsWith('.types.ts'));
    if (typeFiles.length && !fs.existsSync(path.join(typesDir, 'index.ts'))) {
      fs.writeFileSync(
        path.join(typesDir, 'index.ts'),
        typeFiles
          .map((f) => {
            const name = fs
              .readFileSync(path.join(typesDir, f), 'utf8')
              .match(/export (interface|type) (\w+)/)?.[2];
            return name ? `export type { ${name} } from './${f.replace('.ts', '')}';` : null;
          })
          .filter(Boolean)
          .join('\n') + '\n',
      );
    }
  }

  function walkAll(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walkAll(full);
      else if (e.name.endsWith('.ts') || e.name.endsWith('.tsx'))
        rewriteImportsInFile(full, domainDir, moves);
    }
  }
  walkAll(domainDir);
  console.log(domainName, 'moved', moves.size);
}

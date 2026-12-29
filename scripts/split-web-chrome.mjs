/**
 * One-off: split *-web-chrome.tsx into components/web-chrome/ per docs/folder-structure.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const featuresSrc = path.join(root, 'packages/features/src');

function pascalToKebab(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}

function extractBlock(content, startMarker) {
  const start = content.indexOf(startMarker);
  if (start === -1) return null;
  const braceStart = content.indexOf('{', start);
  if (braceStart === -1) return null;
  let depth = 0;
  for (let i = braceStart; i < content.length; i++) {
    if (content[i] === '{') depth++;
    else if (content[i] === '}') {
      depth--;
      if (depth === 0) {
        return content.slice(start, i + 1);
      }
    }
  }
  return null;
}

function splitInterfaces(content) {
  const interfaces = [];
  let searchFrom = 0;
  while (true) {
    const idx = content.indexOf('export interface ', searchFrom);
    if (idx === -1) break;
    const block = extractBlock(content, 'export interface ');
    if (!block) break;
    const nameMatch = block.match(/export interface (\w+)/);
    if (nameMatch) {
      interfaces.push({ name: nameMatch[1], block });
    }
    searchFrom = idx + block.length;
    content = content.slice(0, idx) + ' '.repeat(block.length) + content.slice(idx + block.length);
  }
  return interfaces;
}

function findChromeFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules') {
      out.push(...findChromeFiles(full));
    } else if (entry.name.endsWith('-web-chrome.tsx')) {
      out.push(full);
    }
  }
  return out;
}

function rewriteServiceRunImport(imports, depthFromChrome) {
  const up = '../'.repeat(depthFromChrome);
  return imports.replace(
    /from '\.\.\/service-run\.types'/g,
    `from '${up}service-run.types'`,
  );
}

for (const filePath of findChromeFiles(featuresSrc)) {
  const domainDir = path.dirname(filePath);
  const content = fs.readFileSync(filePath, 'utf8');
  const baseName = path.basename(filePath, '.tsx'); // e.g. care-web-chrome
  const prefix = baseName.replace(/-web-chrome$/, ''); // care

  const importEnd = content.search(/export interface |const \w+WebChromeContext/);
  let imports = importEnd > 0 ? content.slice(0, importEnd).trim() : '';
  imports = imports.replace(/^import React,[^\n]+\n/m, '');
  imports = imports.replace(/^import React from 'react';\n/m, '');

  const interfaces = [];
  let scan = content;
  while (true) {
    const idx = scan.indexOf('export interface ');
    if (idx === -1) break;
    const block = extractBlock(scan.slice(idx), 'export interface ');
    if (!block) break;
    const nameMatch = block.match(/export interface (\w+)/);
    if (nameMatch) interfaces.push({ name: nameMatch[1], block });
    scan = scan.slice(idx + block.length);
  }

  const contextMatch = content.match(/const (\w+WebChromeContext) = createContext/);
  if (!contextMatch) {
    console.error('Skip (no context):', filePath);
    continue;
  }
  const contextName = contextMatch[1];
  const chromeTypeName = interfaces.find((i) => i.name.endsWith('WebChrome'))?.name ?? 'WebChrome';

  const providerBlock = extractBlock(content, `export function ${chromeTypeName.replace('WebChrome', 'WebChromeProvider')}`);
  const providerName = `${chromeTypeName.replace('WebChrome', 'WebChromeProvider')}`;
  const hookMatch = content.match(/export function (use\w+WebChrome)\(\)/);
  const hookName = hookMatch?.[1] ?? `use${chromeTypeName}`;

  const chromeDir = path.join(domainDir, 'components', 'web-chrome');
  const typesDir = path.join(chromeDir, 'types');
  fs.mkdirSync(typesDir, { recursive: true });

  const depthToSrc = path.relative(typesDir, path.join(featuresSrc)).replace(/\\/g, '/') || '.';
  const serviceRunImportPath =
    depthToSrc === '.' ? './service-run.types' : `${depthToSrc}/service-run.types`;

  const typeFiles = [];
  for (const iface of interfaces) {
    const kebab = `${pascalToKebab(iface.name)}.types.ts`;
    let body = iface.block;
    let fileImports = '';
    if (body.includes('ServiceRun')) {
      fileImports = `import type { ServiceRun } from '${serviceRunImportPath.replace('/types', '')}';\n`;
      // fix path: from types folder go up to domain then to src
      fileImports = `import type { ServiceRun } from '${path.relative(typesDir, path.join(featuresSrc, 'service-run.types')).replace(/\\/g, '/')}';\n`;
    }
    if (body.includes('HomeKeepServices') || body.includes('OwnedRecord') || body.includes('StoredFile') || body.includes('FileUpload')) {
      fileImports += `import type { FileUpload, HomeKeepServices, OwnedRecord, StoredFile } from '@homekeep/shared';\n`.replace(
        'FileUpload, HomeKeepServices, OwnedRecord, StoredFile',
        [
          body.includes('FileUpload') ? 'FileUpload' : null,
          body.includes('HomeKeepServices') ? 'HomeKeepServices' : null,
          body.includes('OwnedRecord') ? 'OwnedRecord' : null,
          body.includes('StoredFile') ? 'StoredFile' : null,
        ]
          .filter(Boolean)
          .join(', '),
      );
    }
    const typePath = path.join(typesDir, kebab);
    fs.writeFileSync(typePath, `${fileImports}\n${body}\n`);
    typeFiles.push({ name: iface.name, file: kebab });
  }

  const providerPropsName = `${chromeTypeName.replace('WebChrome', 'WebChromeProvider')}Props`;
  const providerPropsFile = `${pascalToKebab(providerPropsName)}.types.ts`;
  fs.writeFileSync(
    path.join(typesDir, providerPropsFile),
    `import type React from 'react';\n\nimport type { ${chromeTypeName} } from './${pascalToKebab(chromeTypeName)}.types';\n\nexport interface ${providerPropsName} {\n  value: ${chromeTypeName};\n  children: React.ReactNode;\n}\n`,
  );

  const typeIndexLines = typeFiles.map((t) => `export type { ${t.name} } from './${t.file.replace('.ts', '')}';`);
  typeIndexLines.push(`export type { ${providerPropsName} } from './${providerPropsFile.replace('.ts', '')}';`);
  fs.writeFileSync(path.join(typesDir, 'index.ts'), `${typeIndexLines.join('\n')}\n`);

  const contextKebab = `${prefix}-web-chrome-context.ts`;
  fs.writeFileSync(
    path.join(chromeDir, contextKebab),
    `import { createContext } from 'react';\n\nimport type { ${chromeTypeName} } from './types';\n\nexport const ${contextName} = createContext<${chromeTypeName} | null>(null);\n`,
  );

  const providerKebab = `${prefix}-web-chrome-provider.tsx`;
  fs.writeFileSync(
    path.join(chromeDir, providerKebab),
    `import React from 'react';\n\nimport { ${contextName} } from './${contextKebab.replace('.ts', '')}';\nimport type { ${providerPropsName} } from './types';\n\nexport function ${providerName}({\n  value,\n  children,\n}: ${providerPropsName}): React.JSX.Element {\n  return (\n    <${contextName}.Provider value={value}>{children}</${contextName}.Provider>\n  );\n}\n`,
  );

  const hookKebab = `use-${prefix}-web-chrome.ts`;
  fs.writeFileSync(
    path.join(chromeDir, hookKebab),
    `import { useContext } from 'react';\n\nimport { ${contextName} } from './${contextKebab.replace('.ts', '')}';\nimport type { ${chromeTypeName} } from './types';\n\nexport function ${hookName}(): ${chromeTypeName} {\n  const value = useContext(${contextName});\n  if (!value) throw new Error('${providerName} is required');\n  return value;\n}\n`,
  );

  fs.writeFileSync(
    path.join(chromeDir, 'index.ts'),
    `export { ${providerName} } from './${providerKebab.replace('.tsx', '')}';\nexport { ${hookName} } from './${hookKebab.replace('.ts', '')}';\n${typeFiles
      .filter((t) => t.name.endsWith('WebChrome'))
      .map((t) => `export type { ${t.name} } from './types';`)
      .join('\n')}\n`,
  );

  fs.unlinkSync(filePath);
  console.log('Split:', path.relative(root, filePath));
}

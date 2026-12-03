import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';

// Temporary: compare file content seen by the coordinator and main-job worker.
const root = resolve(import.meta.dirname, '../..');
const dir = join(tmpdir(), 'beeq-ci-hash-diagnostics');
const [action, label, other] = process.argv.slice(2);
const extensions = /\.(?:json|tsx?|mts|cts|jsx?|mjs|cjs|scss|md|mdx)$/;

async function walk(path, files) {
  let entries;
  try {
    entries = await readdir(path, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  for (const entry of entries) {
    if (entry.name === 'node_modules') continue;
    const child = join(path, entry.name);
    if (entry.isDirectory()) await walk(child, files);
    else if (entry.isFile() && extensions.test(entry.name)) {
      files[relative(root, child)] = createHash('sha256')
        .update(await readFile(child))
        .digest('hex');
    }
  }
}

if (action === 'capture') {
  if (!/^[\w-]+$/.test(label ?? '')) throw new Error('Invalid snapshot label');
  const files = {};
  await walk(join(root, 'packages/beeq'), files);
  for (const name of [
    'package.json',
    'pnpm-lock.yaml',
    'pnpm-workspace.yaml',
    'tsconfig.base.json',
    'biome.json',
    '.editorconfig',
    '.browserslistrc',
  ]) {
    try {
      files[name] = createHash('sha256')
        .update(await readFile(join(root, name)))
        .digest('hex');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, `${label}.json`), JSON.stringify({ taskHash: process.env.NX_TASK_HASH ?? null, files }));
  console.log(
    `[hash-diagnostic] ${label}: ${Object.keys(files).length} files; task hash ${process.env.NX_TASK_HASH ?? 'n/a'}`,
  );
} else if (action === 'compare') {
  const a = JSON.parse(await readFile(join(dir, `${label}.json`), 'utf8'));
  const b = JSON.parse(await readFile(join(dir, `${other}.json`), 'utf8'));
  const names = [...new Set([...Object.keys(a.files), ...Object.keys(b.files)])].sort();
  const differences = names.filter((name) => a.files[name] !== b.files[name]);
  console.log(`[hash-diagnostic] ${label} -> ${other}: ${differences.length} changed files`);
  for (const name of differences)
    console.log(`[hash-diagnostic] ${name}: ${a.files[name] ?? 'absent'} -> ${b.files[name] ?? 'absent'}`);
} else {
  throw new Error('Expected capture or compare');
}

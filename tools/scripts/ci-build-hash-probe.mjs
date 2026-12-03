import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const root = process.cwd();
const directory = '/tmp/beeq-build-hash-probe';
const files = {};
async function scan(path) {
  let entries;
  try {
    entries = await readdir(path, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  for (const entry of entries) {
    if (entry.name === 'node_modules') continue;
    const file = join(path, entry.name);
    if (entry.isDirectory()) await scan(file);
    else if (entry.isFile()) {
      try {
        files[relative(root, file)] = createHash('sha256')
          .update(await readFile(file))
          .digest('hex');
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
  }
}
await scan(join(root, 'packages/beeq'));
await scan(join(root, 'tools/scripts'));
for (const path of ['package.json', 'tools/package.json']) {
  files[path] = createHash('sha256')
    .update(await readFile(join(root, path)))
    .digest('hex');
}
await mkdir(directory, { recursive: true });
const label = process.argv[2];
await writeFile(join(directory, `${label}.json`), JSON.stringify(files));
console.log(`[hash-probe] ${label}: ${Object.keys(files).length} files`);
if (label === 'storybook-before') {
  const before = JSON.parse(await readFile(join(directory, 'build-start.json'), 'utf8'));
  const changed = [...new Set([...Object.keys(before), ...Object.keys(files)])]
    .sort()
    .filter((p) => before[p] !== files[p]);
  console.log(`[hash-probe] build-start -> storybook-before: ${changed.length} changed files`);
  for (const path of changed)
    console.log(`[hash-probe] ${path}: ${before[path] ?? 'absent'} -> ${files[path] ?? 'absent'}`);
}

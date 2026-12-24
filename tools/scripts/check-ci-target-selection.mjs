import { createProjectGraphAsync } from '@nx/devkit';

// The combined command uses the union of these tags. Ensure no target in that
// union would be selected more broadly than its original per-target filter.
const graph = await createProjectGraphAsync();
const requiredTags = { build: 'publishable', 'test-cem': 'core', e2e: 'core', 'eval-validate': 'skills' };
const allowedTags = Object.values(requiredTags);
const errors = [];

for (const [name, { data }] of Object.entries(graph.nodes)) {
  const tags = data.tags ?? [];
  if (!allowedTags.some((tag) => tags.includes(tag))) continue;

  for (const [target, tag] of Object.entries(requiredTags)) {
    if (data.targets?.[target] && !tags.includes(tag)) errors.push(`${name}:${target} requires tag:${tag}`);
  }
}

if (errors.length > 0) {
  console.error(`Combined CI target selection would change the previous filters:\n${errors.join('\n')}`);
  process.exitCode = 1;
}

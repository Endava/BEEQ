import { appendFile } from 'node:fs/promises';

// Nx Cloud uses a PR merge ref. Chromatic needs the source commit and branch.
const { NX_CLOUD_EVENT_NAME, NX_CLOUD_REF, NX_CLOUD_SHA, NX_CLOUD_REPOSITORY, NX_CLOUD_ENV, GITHUB_TOKEN } =
  process.env;
if (!NX_CLOUD_ENV || !NX_CLOUD_SHA || !NX_CLOUD_REPOSITORY) throw new Error('Missing Nx Cloud Git metadata');

let sha = NX_CLOUD_SHA;
let branch = process.env.NX_CLOUD_REF_NAME;
let slug = NX_CLOUD_REPOSITORY;

if (NX_CLOUD_EVENT_NAME === 'pull_request') {
  const number = /^refs\/pull\/(\d+)\/merge$/.exec(NX_CLOUD_REF ?? '')?.[1];
  if (!number || !GITHUB_TOKEN) throw new Error('Missing pull request ref or GitHub token');
  const response = await fetch(`https://api.github.com/repos/${NX_CLOUD_REPOSITORY}/pulls/${number}`, {
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' },
  });
  if (!response.ok) throw new Error(`Could not read pull request metadata: ${response.status}`);
  const pull = await response.json();
  sha = pull.head?.sha;
  branch = pull.head?.ref;
  slug = pull.head?.repo?.full_name;
}

if (![sha, branch, slug].every((value) => typeof value === 'string' && value.length > 0 && !/[\r\n]/.test(value))) {
  throw new Error('Incomplete Chromatic Git metadata');
}
await appendFile(NX_CLOUD_ENV, `CHROMATIC_SHA=${sha}\nCHROMATIC_BRANCH=${branch}\nCHROMATIC_SLUG=${slug}\n`);

---
name: write-stories
description: 'Write Storybook stories and MDX for a `bq-*` component: argTypes, controls and variants for every state. Use when adding or updating a component''s stories. Files live in the component''s `__storybook__/` folder.'
argument-hint: 'Component name (e.g. "bq-button") or path to the component tsx file'
metadata:
  internal: true
---

# Write BEEQ Storybook Stories

## When to Use

- Adding stories for a new `bq-*` component
- Adding missing story variants for component states
- Updating stories after a component API change
- Writing or updating the MDX documentation page

## File Locations

```
packages/beeq/src/components/<name>/__storybook__/
├── bq-<name>.stories.tsx   # Story definitions
└── bq-<name>.mdx           # Documentation page
```

## Stories File Structure

Use the shared preview factory and controls. Keep the component tag literal so Storybook can resolve the manifest. Set initial values in args. Add a control override only when inference would produce the wrong widget. Use `preview.type` for helper args and avoid names that collide with DOM properties such as `prefix` and `children`.

```tsx
import type { Args } from '@storybook/web-components-vite';
import { html, nothing } from 'lit-html';
import { fn } from 'storybook/test';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-example.mdx';

const { controls, argTypes } = getComponentControls('bq-example');

const meta = preview.type<{ args: { slotContent?: string } }>().meta({
  title: 'Components/Example',
  component: 'bq-example',
  parameters: { controls, docs: { page: mdx } },
  argTypes,
  args: {
    size: 'medium',
    disabled: false,
    slotContent: 'Example',
    bqChange: fn(),
    bqFocus: fn(),
    bqBlur: fn(),
  },
});
```

## Event Actions

Declare every `@Event()` as `args: { bqX: fn() }` (from `storybook/test`) and bind it with `@bqX=${args.bqX}`. Do not use `argTypes: { bqX: { action: 'bqX' } }`: Storybook wraps those actions in mocks, so the Actions panel logs every event twice after a control change.

## Template Pattern

Use `lit-html` tagged template literals. Handle boolean attributes with `?`:

```tsx
const Template = (args: Args) => html`
  <bq-example
    size=${args.size}
    ?disabled=${args.disabled}
    value=${args.value ?? nothing}
    @bqChange=${args.bqChange}
    @bqFocus=${args.bqFocus}
    @bqBlur=${args.bqBlur}
  >
    ${args.slotContent}
  </bq-example>
`;

export const Default = meta.story({ render: Template });
```

## Story Styling

Keep story-only styles inline in the story template. Use a `<style>` block and semantic markup instead of utility classes:

```tsx
const Template = () => html`
  <style>
    main {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--bq-spacing-m);
      padding: var(--bq-spacing-m);
    }
  </style>
  <main>
    <section>...</section>
    <section>...</section>
  </main>
`;
```

Add a BEM-style class when a selector needs to target a specific element, or when styling is reused. Do not add a separate stylesheet for a story.

## Required Story Variants

At minimum, provide stories for:

| Story | Purpose |
|---|---|
| `Default` | Component in its default state |
| `Disabled` | `disabled` prop set |
| `WithPrefix` / `WithSuffix` | Slot usage where applicable |
| One story per primary variant/appearance | e.g. `Primary`, `Secondary`, `Ghost` |

## Chromatic / Snapshot Handling

For animated or stateful components, opt out of Chromatic snapshots:

```tsx
import { skipSnapshotParameters } from '../../../../.storybook/chromatic-parameters';

export const WithAnimation = meta.story({
  render: Template,
  parameters: skipSnapshotParameters,
});
```

For loading states, guard against Chromatic environment:

```tsx
const Template = (args: Args) => {
  const loading = isChromatic() ? false : args.loading;
  return html`<bq-button ?loading=${loading}>...</bq-button>`;
};
```

## MDX Documentation Page

Import `Title`, `Subtitle` and any other docs blocks from `@storybook/addon-docs/blocks`. Use one manifest table per documented element, including related tags. Keep interactive controls in the story file. Link to the design documentation when available.

```mdx
import { ManifestTable } from '../../../../.storybook/manifest-table';

<ManifestTable tagName="bq-example" />
```

## Running Storybook

```bash
pnpm start             # run locally
pnpm build:storybook   # production build
```

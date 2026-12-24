import type { Args } from '@storybook/web-components-vite';
import { html } from 'lit-html';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-empty-state.mdx';

const { controls, argTypes } = getComponentControls('bq-empty-state');

const meta = preview.meta({
  title: 'Components/Empty state',
  component: 'bq-empty-state',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    size: 'medium',
  },
});

export const Default = meta.story({
  render: (args: Args) => html`
    <bq-empty-state size=${args.size}> Title </bq-empty-state>
  `,
});

export const WithBody = meta.story({
  render: (args: Args) => html`
    <style>
      .bq-story-empty-state {
        display: flex;
        flex-direction: row;
        gap: 5rem;
      }
    </style>
    <div class="bq-story-empty-state">
      <bq-empty-state size=${args.size}>
        Title
        <span slot="body"> Description </span>
      </bq-empty-state>
      <bq-empty-state size=${args.size}>
        Title
        <span slot="body">
          Description <a class="bq-link" href="https://example.com">Link</a>
        </span>
      </bq-empty-state>
    </div>
  `,
});

export const WithCallToAction = meta.story({
  render: (args: Args) => html`
    <style>
      .bq-story-empty-state {
        display: flex;
        flex-direction: row;
        gap: 5rem;
      }
      .bq-story-empty-state [slot="footer"] {
        display: flex;
        gap: var(--bq-spacing-xs);
      }
    </style>
    <div class="bq-story-empty-state">
      <bq-empty-state size=${args.size}>
        Title
        <span slot="body">
          Description <a class="bq-link" href="https://example.com">Link</a>
        </span>
        <div slot="footer">
          <bq-button appearance="primary" size="small"> Button </bq-button>
        </div>
      </bq-empty-state>
      <bq-empty-state size=${args.size}>
        Title
        <span slot="body">
          Description <a class="bq-link" href="https://example.com">Link</a>
        </span>
        <div slot="footer">
          <bq-button size="small" variant="ghost"> Button </bq-button>
        </div>
      </bq-empty-state>
      <bq-empty-state size=${args.size}>
        Title
        <span slot="body">
          Description <a class="bq-link" href="https://example.com">Link</a>
        </span>
        <div slot="footer">
          <bq-button size="small" variant="ghost"> Button </bq-button>
          <bq-button appearance="primary" size="small"> Button </bq-button>
        </div>
      </bq-empty-state>
    </div>
  `,
});

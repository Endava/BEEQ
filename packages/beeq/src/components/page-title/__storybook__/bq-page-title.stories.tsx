import type { Args } from '@storybook/web-components-vite';
import { html, nothing } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-page-title.mdx';

const { controls, argTypes } = getComponentControls('bq-page-title');

const meta = preview.meta({
  title: 'Components/Page title',
  component: 'bq-page-title',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
});

const Template = (args: Args) => {
  const actionsSlotClass = args['custom-style']
    ? 'bq-story-page-title__actions bq-story-page-title__actions--custom'
    : 'bq-story-page-title__actions';

  return html`
    <style>
      .bq-story-page-title__actions {
        display: flex;
      }
      .bq-story-page-title__actions--custom {
        flex-grow: 1;
        justify-content: flex-end;
      }
      .bq-story-page-title__action {
        padding-block: var(--bq-spacing-xs2);
        padding-inline: var(--bq-spacing-xs2);
      }
    </style>
    <bq-page-title class="bq-story-page-title">
      ${
        args['have-back-navigation']
          ? html`
            <bq-button appearance="link" slot="back">
              <bq-icon
                color="text--primary"
                name="arrow-left"
                weight="bold"
                role="img"
                title="Navigate back to the previous page"
              ></bq-icon>
            </bq-button>
          `
          : nothing
      }
      ${args.title}
      ${args['sub-title'] ? html`<div slot="sub-title">${args['sub-title']}</div>` : nothing}
      ${
        args.actions
          ? html`<div class="${actionsSlotClass}" slot="suffix">
            ${unsafeHTML(args.actions)}
          </div>`
          : nothing
      }
    </bq-page-title>
  `;
};

export const Default = meta.story({
  render: Template,
  args: {
    title: 'Title',
  },
});

export const TitleBack = meta.story({
  name: 'Title + Back',
  render: Template,
  args: {
    'have-back-navigation': true,
    title: 'Title',
  },
});

export const TitleBackSubtitle = meta.story({
  name: 'Title + Back + Subtitle',
  render: Template,
  args: {
    'have-back-navigation': true,
    title: 'Title',
    'sub-title': 'Sub-title',
  },
});

export const TitleBackActions = meta.story({
  name: 'Custom - Title + Back + Subtitle + Actions',
  render: Template,
  args: {
    'have-back-navigation': true,
    title: 'Title',
    'sub-title': 'Sub-title',
    actions: `
      <bq-icon class="bq-story-page-title__action" color="text--brand" name="pencil-simple-bold"></bq-icon>
      <bq-icon class="bq-story-page-title__action" color="text--brand" name="download-simple-bold"></bq-icon>
    `,
    'custom-style': true,
  },
});

export const TitleBackActionsCustomDefault = meta.story({
  name: 'Default - Title + Back + Subtitle + Actions + Divider',
  render: Template,
  args: {
    'have-back-navigation': true,
    title: 'Title',
    'sub-title': 'Sub-title',
    actions: `
      <bq-icon class="bq-story-page-title__action" color="text--brand" name="pencil-simple-bold"></bq-icon>
      <bq-icon class="bq-story-page-title__action" color="text--brand" name="download-simple-bold"></bq-icon>
    `,
  },
});

export const TitleBackActionsCustom = meta.story({
  name: 'Custom - Title + Back + Subtitle + Actions + Divider',
  render: Template,
  args: {
    customDivider: true,
    'have-back-navigation': true,
    title: 'Title',
    'sub-title': 'Sub-title',
    actions: `
      <bq-icon class="bq-story-page-title__action" color="text--brand" name="pencil-simple-bold"></bq-icon>
      <bq-icon class="bq-story-page-title__action" color="text--brand" name="download-simple-bold"></bq-icon>
    `,
    'custom-style': true,
  },
});

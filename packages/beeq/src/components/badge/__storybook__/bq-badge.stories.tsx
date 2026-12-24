import type { Args } from '@storybook/web-components-vite';
import { html } from 'lit-html';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-badge.mdx';

const { controls, argTypes } = getComponentControls('bq-badge');

const meta = preview.meta({
  title: 'Components/Badge',
  component: 'bq-badge',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    size: 'small',
  },
});

const Template = (args: Args) => html`
  <bq-badge
    background-color=${args['background-color']}
    size=${args.size}
    text-color=${args['text-color']}
  >
    ${args.content}
  </bq-badge>
`;

export const Default = meta.story({
  render: Template,
});

export const SizeMedium = meta.story({
  render: Template,
  args: { size: 'medium' },
});

export const BackgroundColor = meta.story({
  render: Template,
  args: {
    'background-color': 'ui--success',
    size: 'medium',
  },
});

export const SingleDigit = meta.story({
  render: Template,
  args: { content: '2' },
});

export const TwoDigits = meta.story({
  render: Template,
  args: { content: '12' },
});

export const WithText = meta.story({
  render: Template,
  args: {
    'background-color': 'ui--success',
    content: 'online',
  },
});

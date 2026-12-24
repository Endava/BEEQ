import type { Args } from '@storybook/web-components-vite';
import { html } from 'lit-html';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-status.mdx';

const { controls, argTypes } = getComponentControls('bq-status');

const meta = preview.meta({
  title: 'Components/Status',
  component: 'bq-status',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    type: 'neutral',
  },
});

const Template = (args: Args) => html`
  <bq-status type=${args.type}>${args.label}</bq-status>
`;

export const Alert = meta.story({
  render: Template,
  args: {
    label: 'Alert status',
    type: 'alert',
  },
});

export const Danger = meta.story({
  render: Template,
  args: {
    label: 'Danger status',
    type: 'danger',
  },
});

export const Info = meta.story({
  render: Template,
  args: {
    label: 'Information status',
    type: 'info',
  },
});

export const Neutral = meta.story({
  render: Template,
  args: {
    label: 'Neutral status',
  },
});

export const Success = meta.story({
  render: Template,
  args: {
    label: 'Success status',
    type: 'success',
  },
});

import type { Args } from '@storybook/web-components-vite';
import { html } from 'lit-html';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-avatar.mdx';

const { controls, argTypes } = getComponentControls('bq-avatar');

const meta = preview.meta({
  title: 'Components/Avatar',
  component: 'bq-avatar',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes: {
    ...argTypes,
    shape: { control: 'inline-radio', options: ['circle', 'square'] },
  },
  args: {
    label: 'Avatar component label',
    shape: 'circle',
    size: 'medium',
    'badge-content': '9',
  },
});

const Template = (args: Args) => html`
  <bq-avatar
    alt-text=${args['alt-text']}
    image=${args.image}
    label=${args.label}
    initials=${args.initials}
    shape=${args.shape}
    size=${args.size}
  ></bq-avatar>
`;

export const Image = meta.story({
  render: Template,
  args: {
    'alt-text': 'User profile',
    image:
      'https://images.unsplash.com/photo-1524593689594-aae2f26b75ab?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&w=1000&q=80',
  },
});

export const Initials = meta.story({
  render: Template,
  args: {
    initials: 'JS',
  },
});

export const WithBadge = meta.story({
  render: (args: Args) =>
    html`<bq-avatar
      alt-text=${args['alt-text']}
      image=${args.image}
      label=${args.label}
      initials=${args.initials}
      shape=${args.shape}
      size=${args.size}
    >
      <bq-badge slot="badge" text-color="#fff"
        >${args['badge-content']}</bq-badge
      >
    </bq-avatar>`,
  args: {
    image:
      'https://images.unsplash.com/photo-1524593689594-aae2f26b75ab?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&w=1000&q=80',
  },
});

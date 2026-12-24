import type { Args } from '@storybook/web-components-vite';
import { html } from 'lit-html';
import { fn } from 'storybook/test';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-side-menu-item.mdx';

const { controls, argTypes } = getComponentControls('bq-side-menu-item');

const meta = preview.type<{ args: { text?: string } }>().meta({
  title: 'Components/Side menu/Side menu item',
  component: 'bq-side-menu-item',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    active: false,
    disabled: false,
    collapse: false,
    // Not part of the component
    text: 'Menu item',
    // Events
    bqBlur: fn(),
    bqFocus: fn(),
    bqClick: fn(),
  },
});

const Template = (args: Args) => html`
  <style>
    .bq-story-side-menu-item bq-badge {
      margin-left: auto;
    }
  </style>
  <bq-side-menu-item
    class="bq-story-side-menu-item"
    ?active=${args.active}
    ?disabled=${args.disabled}
    ?collapse=${args.collapse}
    @bqBlur=${args.bqBlur}
    @bqClick=${args.bqClick}
    @bqFocus=${args.bqFocus}
  >
    <bq-icon name="star-four" slot="prefix"></bq-icon>
    ${args.text}
    <bq-badge slot="suffix"> 5 </bq-badge>
  </bq-side-menu-item>
`;

export const Default = meta.story({
  render: Template,
  args: {},
});

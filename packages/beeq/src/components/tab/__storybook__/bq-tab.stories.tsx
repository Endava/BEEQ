import type { Args } from '@storybook/web-components-vite';
import { html } from 'lit-html';
import { ifDefined } from 'lit-html/directives/if-defined.js';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-tab.mdx';

const { controls, argTypes } = getComponentControls('bq-tab');

const meta = preview.type<{ args: { text?: string } }>().meta({
  title: 'Components/Tabs/Tab',
  component: 'bq-tab',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    text: 'Tab',
    active: false,
    disabled: false,
    size: 'medium',
    orientation: 'horizontal',
    placement: 'start',
  },
});

const Template = (args: Args) => {
  return html`
    <bq-tab
      .size=${args.size}
      .orientation=${args.orientation}
      .placement=${args.placement}
      controls=${ifDefined(args.controls)}
      tab-id=${ifDefined(args['tab-id'])}
      ?active=${args.active}
      ?disabled=${args.disabled}
    >
      ${args.text}
    </bq-tab>
  `;
};

export const Default = meta.story({
  render: Template,
});

export const Icon = meta.story({
  render: (args: Args) => html`
    <bq-tab
      .size=${args.size}
      .orientation=${args.orientation}
      .placement=${args.placement}
      controls=${ifDefined(args.controls)}
      tab-id=${ifDefined(args['tab-id'])}
      ?active=${args.active}
      ?disabled=${args.disabled}
    >
      <bq-icon name="arrow-circle-left" slot="icon"></bq-icon>
      ${args.text}
    </bq-tab>
  `,
});

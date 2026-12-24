import type { Args } from '@storybook/web-components-vite';
import { html } from 'lit-html';
import { ifDefined } from 'lit-html/directives/if-defined.js';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-tooltip.mdx';

const { controls, argTypes } = getComponentControls('bq-tooltip');

const meta = preview.meta({
  title: 'Components/Tooltip',
  component: 'bq-tooltip',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
    layout: 'centered',
  },
  argTypes: {
    ...argTypes,
    'display-on': { control: 'inline-radio', options: ['click', 'hover'] },
  },
  args: {
    'always-visible': false,
    distance: 10,
    'display-on': 'hover',
    'hide-arrow': false,
    placement: 'top',
    visible: false,
    'same-width': false,
  },
});

const Template = (args: Args) => html`
  <bq-tooltip
    ?always-visible=${args['always-visible']}
    distance=${ifDefined(args.distance)}
    display-on=${ifDefined(args['display-on'])}
    ?hide-arrow=${args['hide-arrow']}
    placement=${ifDefined(args.placement)}
    ?same-width=${args['same-width']}
    ?visible=${args.visible}
  >
    ${args.text}
    <bq-button slot="trigger">${args.trigger}</bq-button>
  </bq-tooltip>
`;

export const Default = meta.story({
  render: Template,
  args: {
    visible: true,
    // This is not part of the component
    text: "Yuhu! I'm a tooltip 🙃",
    trigger: 'Hover me!',
  },
});

export const Bottom = meta.story({
  render: Template,
  args: {
    placement: 'bottom',
    visible: true,
    // This is not part of the component
    text: "Yuhu! I'm a tooltip 🙃",
    trigger: 'Hover me!',
  },
});

export const Right = meta.story({
  render: Template,
  args: {
    placement: 'right',
    visible: true,
    // This is not part of the component
    text: "Yuhu! I'm a tooltip 🙃",
    trigger: 'Hover me!',
  },
});

export const Left = meta.story({
  render: Template,
  args: {
    placement: 'left',
    visible: true,
    // This is not part of the component
    text: "Yuhu! I'm a tooltip 🙃",
    trigger: 'Hover me!',
  },
});

export const NoArrow = meta.story({
  render: Template,
  args: {
    'hide-arrow': true,
    visible: true,
    // This is not part of the component
    text: "Yuhu! I'm a tooltip 🙃",
    trigger: 'Hover me!',
  },
});

export const SameWidth = meta.story({
  render: Template,
  args: {
    'same-width': true,
    visible: true,
    // This is not part of the component
    text: 'Tooltip',
    trigger: 'Hover me!',
  },
});

export const LongContent = meta.story({
  render: Template,
  args: {
    visible: true,
    // This is not part of the component
    text: "Yuhu! I'm a tooltip 🙃, and I'm a long text that probably shouldn't be shown here but 'ce sa fac'",
    trigger: 'Hover me!',
  },
});

export const AlwaysVisible = meta.story({
  render: Template,
  args: {
    'always-visible': true,
    // This is not part of the component
    text: "Yuhu! I'm a tooltip 🙃, and I'm a long text that probably shouldn't be shown here but 'ce sa fac'",
    trigger: 'Hover me!',
  },
});

export const DisplayOnClick = meta.story({
  render: Template,
  args: {
    'display-on': 'click',
    visible: true,
    // This is not part of the component
    text: "Yuhu! I'm a tooltip 🙃",
    trigger: 'Click me!',
  },
});

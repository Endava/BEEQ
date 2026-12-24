import type { Args } from '@storybook/web-components-vite';
import { html, nothing } from 'lit-html';
import { ifDefined } from 'lit-html/directives/if-defined.js';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { fn } from 'storybook/test';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-accordion.mdx';

const { controls, argTypes } = getComponentControls('bq-accordion');

const meta = preview.type<{ args: { header?: string } }>().meta({
  title: 'Components/Accordion',
  component: 'bq-accordion',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    appearance: 'filled',
    disabled: false,
    expanded: false,
    'no-animation': false,
    rotate: false,
    size: 'medium',
    // Not part of the component
    header: 'Header',
    // Events
    bqBlur: fn(),
    bqFocus: fn(),
    bqClick: fn(),
    bqOpen: fn(),
    bqAfterOpen: fn(),
    bqClose: fn(),
    bqAfterClose: fn(),
  },
});

const Template = (args: Args) => html`
  <bq-accordion
    appearance=${args.appearance}
    ?disabled=${args.disabled}
    ?expanded=${args.expanded}
    ?no-animation=${args['no-animation']}
    ?rotate=${args.rotate}
    size=${args.size}
    @bqBlur=${args.bqBlur}
    @bqFocus=${args.bqFocus}
    @bqClick=${args.bqClick}
    @bqOpen=${args.bqOpen}
    @bqAfterOpen=${args.bqAfterOpen}
    @bqClose=${args.bqClose}
    @bqAfterClose=${args.bqAfterClose}
  >
    ${ifDefined(args.prefix) ? unsafeHTML(args.prefix) : nothing}
    <span slot="header">${args.header}</span>
    <div>
      Lorem ipsum dolor sit amet consectetur adipisicing elit. Itaque magnam
      corporis perferendis, architecto vel ullam officia officiis necessitatibus
      optio nam soluta labore libero debitis? Delectus enim quaerat laboriosam
      consequatur ea.
    </div>
    ${ifDefined(args.suffix) ? args.suffix : nothing}
    <!-- Custom collapse/expand icon -->
    ${ifDefined(args.collapse) ? unsafeHTML(args.collapse) : nothing}
  </bq-accordion>
`;

export const Default = meta.story({
  render: Template,
});

export const Expanded = meta.story({
  render: Template,
  args: {
    expanded: true,
  },
});

export const Ghost = meta.story({
  render: Template,
  args: {
    appearance: 'ghost',
    expanded: true,
  },
});

export const Prefix = meta.story({
  render: Template,
  args: {
    prefix: `<bq-icon name="heart" slot="prefix"></bq-icon>`,
  },
});

export const Avatar = meta.story({
  render: Template,
  args: {
    prefix: `
      <bq-avatar
        size="xsmall"
        image="https://images.unsplash.com/photo-1524593689594-aae2f26b75ab?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&w=1000&q=80"
        slot="prefix"
      ></bq-avatar>
    `,
  },
});

export const Suffix = meta.story({
  render: Template,
  args: {
    suffix: `<bq-icon name="gear" slot="suffix"></bq-icon>`,
  },
});

export const CustomCollapseExpand = meta.story({
  render: Template,
  args: {
    collapse: `<bq-icon name="caret-up" slot="expand"></bq-icon>`,
    rotate: true,
  },
});

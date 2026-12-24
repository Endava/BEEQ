import type { Args } from '@storybook/web-components-vite';
import { html } from 'lit-html';
import { ifDefined } from 'lit-html/directives/if-defined.js';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { fn } from 'storybook/test';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-breadcrumb.mdx';

const { controls, argTypes } = getComponentControls('bq-breadcrumb');

const meta = preview.type<{ args: { customSeparator?: string; useLinks?: boolean } }>().meta({
  title: 'Components/Breadcrumb',
  component: 'bq-breadcrumb',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    label: 'Breadcrumbs',
    bqBlur: fn(),
    bqClick: fn(),
    bqFocus: fn(),
    customSeparator: '',
    useLinks: false,
  },
});

const Template = (args: Args) => html`
  <bq-breadcrumb
    label=${args.label}
    @bqBlur=${args.bqBlur}
    @bqClick=${args.bqClick}
    @bqFocus=${args.bqFocus}
  >
    ${unsafeHTML(args.customSeparator)}
    <bq-breadcrumb-item
      href=${ifDefined(args.useLinks ? 'https://example.com/' : null)}
      target=${ifDefined(args.useLinks ? '_blank' : null)}
      aria-label="Home page"
    >
      <bq-icon name="house-line" size="16" aria-hidden="true"></bq-icon>
      Home
    </bq-breadcrumb-item>
    <bq-breadcrumb-item
      href=${ifDefined(args.useLinks ? 'https://example.com/' : null)}
      target=${ifDefined(args.useLinks ? '_blank' : null)}
      aria-label="Men's Clothing"
    >
      Men's Clothing
    </bq-breadcrumb-item>
    <bq-breadcrumb-item
      href=${ifDefined(args.useLinks ? 'https://example.com/' : null)}
      target=${ifDefined(args.useLinks ? '_blank' : null)}
      aria-label="Shirts"
    >
      <bq-icon name="shirt-folded" size="16" aria-hidden="true"></bq-icon>
      Shirts
    </bq-breadcrumb-item>
    <bq-breadcrumb-item
      href=${ifDefined(args.useLinks ? 'https://example.com/' : null)}
      target=${ifDefined(args.useLinks ? '_blank' : null)}
      aria-label="Casual shirts"
    >
      Casual shirts
    </bq-breadcrumb-item>
  </bq-breadcrumb>
`;

export const Default = meta.story({
  render: Template,
  args: {},
});

export const CaretSeparator = meta.story({
  render: Template,
  args: {
    customSeparator: '<bq-icon name="caret-right" size="12" slot="separator" />',
  },
});

export const Links = meta.story({
  render: Template,
  args: {
    useLinks: true,
  },
});

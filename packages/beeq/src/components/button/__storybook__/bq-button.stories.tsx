import type { Args } from '@storybook/web-components-vite';
import { html, nothing } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { fn } from 'storybook/test';

import { isChromatic, skipSnapshotParameters } from '../../../../.storybook/chromatic-parameters';
import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-button.mdx';

const { controls, argTypes } = getComponentControls('bq-button');

const meta = preview.meta({
  title: 'Components/Button',
  component: 'bq-button',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    appearance: 'primary',
    border: 'm',
    block: false,
    disabled: false,
    href: undefined,
    'justify-content': 'center',
    label: undefined,
    loading: false,
    'only-icon': false,
    size: 'medium',
    target: undefined,
    type: 'button',
    variant: 'standard',
    // Events
    bqBlur: fn(),
    bqFocus: fn(),
    bqClick: fn(),
  },
});

const Template = (args: Args) => {
  // In Chromatic environment, make sure loading is false
  const loading = isChromatic() ? false : args.loading;

  return html`
    <bq-button
      appearance=${args.appearance}
      ?block=${args.block}
      border=${args.border}
      ?disabled=${args.disabled}
      download=${args.download ?? nothing}
      href=${args.href}
      justify-content=${args['justify-content']}
      label=${args.label}
      ?loading=${loading}
      ?only-icon=${args['only-icon']}
      size=${args.size}
      target=${args.target}
      type=${args.type}
      variant=${args.variant}
      @bqBlur=${args.bqBlur}
      @bqClick=${args.bqClick}
      @bqFocus=${args.bqFocus}
    >
      ${args.buttonPrefix ? unsafeHTML(args.buttonPrefix) : nothing}
      ${args.buttonText ? unsafeHTML(args.buttonText) : nothing}
      ${args.buttonSuffix ? unsafeHTML(args.buttonSuffix) : nothing}
    </bq-button>
  `;
};

export const Primary = meta.story({
  render: Template,
  args: {
    buttonText: 'Primary button',
  },
});

export const Secondary = meta.story({
  render: Template,
  args: {
    appearance: 'secondary',
    buttonText: 'Secondary button',
  },
});

export const Link = meta.story({
  render: Template,
  args: {
    appearance: 'link',
    href: 'https://www.example.com',
    target: '_blank',
    buttonText: 'Link button',
  },
});

export const Text = meta.story({
  render: Template,
  args: {
    appearance: 'text',
    buttonText: 'Text button',
  },
});

export const Loading = meta.story({
  render: Template,
  args: {
    appearance: 'primary',
    loading: true,
    buttonText: 'Loading button',
  },
  parameters: skipSnapshotParameters,
});

export const Block = meta.story({
  render: Template,
  args: {
    block: true,
    buttonText: 'Block button',
  },
});

export const IconLeft = meta.story({
  render: Template,
  args: {
    buttonText: 'Previous step',
    buttonPrefix: `<bq-icon aria-hidden="true" name="arrow-circle-left" slot="prefix"></bq-icon>`,
  },
});

export const IconRight = meta.story({
  render: Template,
  args: {
    buttonText: 'Next step',
    buttonSuffix: `<bq-icon aria-hidden="true" name="arrow-circle-right" slot="suffix"></bq-icon>`,
  },
});

export const OnlyIcon = meta.story({
  render: Template,
  args: {
    buttonText: `<bq-icon aria-hidden="true" name="bell-ringing"></bq-icon>`,
    label: 'Notifications',
    'only-icon': true,
  },
});

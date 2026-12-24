import type { Args } from '@storybook/web-components-vite';
import { html, nothing } from 'lit-html';
import { ifDefined } from 'lit-html/directives/if-defined.js';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { fn } from 'storybook/test';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-steps.mdx';

const { controls, argTypes } = getComponentControls('bq-steps');

const meta = preview.meta({
  title: 'Components/Steps',
  component: 'bq-steps',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    'divider-color': 'stroke--primary',
    orientation: 'horizontal',
    size: 'medium',
    // Events
    bqClick: fn(),
    bqFocus: fn(),
    bqBlur: fn(),
  },
});

const Template = (args: Args) => {
  return html`
    <bq-steps
      orientation=${args.orientation}
      divider-color=${args['divider-color']}
      type=${args.type}
      size=${args.size}
      @bqClick=${args.bqClick}
      @bqFocus=${args.bqFocus}
      @bqBlur=${args.bqBlur}
      style=${args.orientation === 'vertical' ? 'height: 95vh;' : ''}
    >
      ${ifDefined(args.stepItems) ? unsafeHTML(args.stepItems) : nothing}
    </bq-steps>
  `;
};

export const Dots = meta.story({
  render: Template,
  args: {
    type: 'dot',
    stepItems: `
      <bq-step-item status="default">
        <bq-icon aria-hidden="true" slot="prefix" name="circle"></bq-icon>
        <span>Title</span>
        <span slot="description">Description</span>
      </bq-step-item>
      <bq-step-item status="error">
        <bq-icon aria-hidden="true" slot="prefix" name="x-circle"></bq-icon>
        <span>Title</span>
        <span slot="description">Description</span>
      </bq-step-item>
      <bq-step-item status="completed">
        <bq-icon aria-hidden="true" slot="prefix" name="check-circle"></bq-icon>
        <span>Title</span>
        <span slot="description">Description</span>
      </bq-step-item>
      <bq-step-item status="current">
        <bq-icon aria-hidden="true" slot="prefix" name="circle"></bq-icon>
        <span>Title</span>
        <span slot="description">Description</span>
      </bq-step-item>
      <bq-step-item status="disabled">
        <bq-icon aria-hidden="true" slot="prefix" name="circle"></bq-icon>
        <span>Title</span>
        <span slot="description">Description</span>
      </bq-step-item>
    `,
  },
});

export const Icons = meta.story({
  render: Template,
  args: {
    type: 'icon',
    stepItems: `
      <bq-step-item status="completed">
        <bq-icon aria-hidden="true" slot="prefix" name="airplane-takeoff"></bq-icon>
        <span>Flight</span>
        <span slot="description">Reserve your flight</span>
      </bq-step-item>
      <bq-step-item status="completed">
        <bq-icon aria-hidden="true" slot="prefix" name="bed"></bq-icon>
        <span>Accommodation</span>
        <span slot="description">Reserve your accommodation</span>
      </bq-step-item>
      <bq-step-item status="error">
        <bq-icon aria-hidden="true" slot="prefix" name="car"></bq-icon>
        <span>Rent a car</span>
        <span slot="description">There was an error with your reservation</span>
      </bq-step-item>
      <bq-step-item status="current">
        <bq-icon aria-hidden="true" slot="prefix" name="tree-palm"></bq-icon>
        <span>Enjoy your holidays!</span>
        <span slot="description">You're ready for your vacations</span>
      </bq-step-item>
    `,
  },
});

export const Numbers = meta.story({
  render: Template,
  args: {
    type: 'numeric',
    stepItems: `
      <bq-step-item status="default">
        <span aria-label="Step 1" slot="prefix">1</span>
        <span>Title</span>
        <span slot="description">Description</span>
      </bq-step-item>
      <bq-step-item status="completed">
        <span aria-label="Step 2" slot="prefix">2</span>
        <span>Title</span>
        <span slot="description">Description</span>
      </bq-step-item>
      <bq-step-item status="error">
        <span aria-label="Step 3" slot="prefix">3</span>
        <span>Title</span>
        <span slot="description">Description</span>
      </bq-step-item>
      <bq-step-item status="current">
        <span aria-label="Step 4" slot="prefix">4</span>
        <span>Title</span>
        <span slot="description">Description</span>
      </bq-step-item>
      <bq-step-item status="disabled">
        <span aria-label="Step 5" slot="prefix">5</span>
        <span>Title</span>
        <span slot="description">Description</span>
      </bq-step-item>
    `,
  },
});

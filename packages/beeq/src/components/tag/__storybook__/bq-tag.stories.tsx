import type { Args } from '@storybook/web-components-vite';
import { html, nothing } from 'lit-html';
import { ifDefined } from 'lit-html/directives/if-defined.js';
import { fn } from 'storybook/test';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import { TAG_COLOR } from '../bq-tag.types';
import mdx from './bq-tag.mdx';

const { controls, argTypes } = getComponentControls('bq-tag');

const meta = preview.meta({
  title: 'Components/Tag',
  component: 'bq-tag',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes: {
    ...argTypes,
    color: { control: 'select', options: [...TAG_COLOR] },
  },
  args: {
    border: undefined,
    clickable: false,
    color: undefined,
    disabled: false,
    hidden: false,
    removable: false,
    selected: false,
    size: 'medium',
    variant: 'filled',
    // Events
    bqClose: fn(),
    bqOpen: fn(),
    bqClick: fn(),
    bqBlur: fn(),
    bqFocus: fn(),
  },
});

const Template = (args: Args) => html`
  <bq-tag
    border=${ifDefined(args.border)}
    ?clickable=${args.clickable}
    color=${ifDefined(args.color)}
    ?disabled=${args.disabled}
    ?hidden=${args.hidden}
    ?removable=${args.removable}
    ?selected=${args.selected}
    size=${ifDefined(args.size)}
    variant=${ifDefined(args.variant)}
    @bqOpen=${args.bqOpen}
    @bqClose=${args.bqClose}
    @bqClick=${args.bqClick}
    @bqFocus=${args.bqFocus}
    @bqBlur=${args.bqBlur}
  >
    ${args.icon ? html`<bq-icon name=${args.icon} slot="prefix"></bq-icon>` : nothing}
    ${args.text}
  </bq-tag>
`;

export const Default = meta.story({
  render: Template,
  args: {
    text: 'Tag',
  },
});

export const Size = meta.story({
  render: (args: Args) => html`
    <style>
      .bq-story-tag {
        display: flex;
        gap: var(--bq-spacing-s);
      }
    </style>
    <div class="bq-story-tag">
      <!-- Extra small -->
      ${Template({ ...args, size: 'xsmall', text: 'Extra small' })}
      <!-- Small -->
      ${Template({ ...args, size: 'small', text: 'Small' })}
      <!-- Medium -->
      ${Template({ ...args, size: 'medium', text: 'Medium' })}
    </div>
  `,
});

export const Clickable = meta.story({
  render: (args: Args) => html`
    <style>
      .bq-story-tag {
        display: flex;
        gap: var(--bq-spacing-s);
      }
    </style>
    <div class="bq-story-tag">
      <!-- Default -->
      ${Template({ ...args })}
      <!-- Active/Selected -->
      ${Template({ ...args, selected: true })}
    </div>
  `,
  args: {
    text: 'Tag',
    clickable: true,
  },
});

export const ColorFilled = meta.story({
  name: 'Color - filled',
  render: (args: Args) => html`
    <style>
      .bq-story-tag {
        display: flex;
        gap: var(--bq-spacing-s);
      }
    </style>
    <div class="bq-story-tag">
      <!-- Success -->
      ${Template({ ...args, color: 'success', text: 'Success' })}
      <!-- Info -->
      ${Template({ ...args, color: 'info', text: 'Info' })}
      <!-- Error -->
      ${Template({ ...args, color: 'error', text: 'Error' })}
      <!-- Warning -->
      ${Template({ ...args, color: 'warning', text: 'Warning' })}
      <!-- Gray -->
      ${Template({ ...args, color: 'gray', text: 'Gray' })}
    </div>
  `,
});

export const ColorOutline = meta.story({
  name: 'Color - outline',
  render: (args: Args) => html`
    <style>
      .bq-story-tag {
        display: flex;
        gap: var(--bq-spacing-s);
      }
    </style>
    <div class="bq-story-tag">
      <!-- Success -->
      ${Template({ ...args, color: 'success', text: 'Success' })}
      <!-- Info -->
      ${Template({ ...args, color: 'info', text: 'Info' })}
      <!-- Error -->
      ${Template({ ...args, color: 'error', text: 'Error' })}
      <!-- Warning -->
      ${Template({ ...args, color: 'warning', text: 'Warning' })}
      <!-- Gray -->
      ${Template({ ...args, color: 'gray', text: 'Gray' })}
    </div>
  `,
  args: {
    variant: 'outline',
  },
});

export const CustomColor = meta.story({
  name: 'Color - custom',
  render: (args: Args) => html`
    <style>
      .bq-story-tag {
        display: flex;
        gap: var(--bq-spacing-s);
      }
    </style>
    <div class="bq-story-tag">
      <!-- Hex custom color -->
      ${Template({ ...args, color: '#FF5733', text: 'HEX', icon: 'yin-yang' })}
      <!-- Rgba custom color -->
      ${Template({
        ...args,
        color: 'rgba(255, 87, 51, 0.7)',
        text: 'RGBA',
        icon: 'rss',
      })}
      <!-- Theme custom color palette -->
      ${Template({
        ...args,
        color: 'sky-600',
        text: 'Theme Palette',
        icon: 'palette',
      })}
    </div>
  `,
  args: {
    variant: 'outline',
  },
});

export const RemovableFilled = meta.story({
  name: 'Removable - filled',
  render: (args: Args) => html`
    <style>
      .bq-story-tag {
        display: flex;
        gap: var(--bq-spacing-s);
      }
    </style>
    <div class="bq-story-tag">
      <!-- Default -->
      ${Template({ ...args, text: 'Default' })}
      <!-- Success -->
      ${Template({ ...args, color: 'success', text: 'Success' })}
      <!-- Info -->
      ${Template({ ...args, color: 'info', text: 'Info' })}
      <!-- Error -->
      ${Template({ ...args, color: 'error', text: 'Error' })}
      <!-- Warning -->
      ${Template({ ...args, color: 'warning', text: 'Warning' })}
      <!-- Gray -->
      ${Template({ ...args, color: 'gray', text: 'Gray' })}
    </div>
  `,
  args: {
    removable: true,
  },
});

export const RemovableOutline = meta.story({
  name: 'Removable - outline',
  render: (args: Args) => html`
    <style>
      .bq-story-tag {
        display: flex;
        gap: var(--bq-spacing-s);
      }
    </style>
    <div class="bq-story-tag">
      <!-- Default -->
      ${Template({ ...args, text: 'Default' })}
      <!-- Success -->
      ${Template({ ...args, color: 'success', text: 'Success' })}
      <!-- Info -->
      ${Template({ ...args, color: 'info', text: 'Info' })}
      <!-- Error -->
      ${Template({ ...args, color: 'error', text: 'Error' })}
      <!-- Warning -->
      ${Template({ ...args, color: 'warning', text: 'Warning' })}
      <!-- Gray -->
      ${Template({ ...args, color: 'gray', text: 'Gray' })}
    </div>
  `,
  args: {
    removable: true,
    variant: 'outline',
  },
});

export const WithIconFilled = meta.story({
  name: 'Prefix - filled',
  render: (args: Args) => html`
    <style>
      .bq-story-tag {
        display: flex;
        gap: var(--bq-spacing-s);
      }
    </style>
    <div class="bq-story-tag">
      <!-- Default -->
      ${Template({ ...args, text: 'Default', icon: 'alarm' })}
      <!-- Success -->
      ${Template({
        ...args,
        color: 'success',
        text: 'Success',
        icon: 'check-circle',
      })}
      <!-- Info -->
      ${Template({ ...args, color: 'info', text: 'Info', icon: 'info' })}
      <!-- Error -->
      ${Template({
        ...args,
        color: 'error',
        text: 'Error',
        icon: 'warning-diamond',
      })}
      <!-- Warning -->
      ${Template({
        ...args,
        color: 'warning',
        text: 'Warning',
        icon: 'warning',
      })}
      <!-- Gray -->
      ${Template({
        ...args,
        color: 'gray',
        text: 'Gray',
        icon: 'video-camera-slash',
      })}
    </div>
  `,
  args: {
    variant: 'filled',
  },
});

export const WithIconOutline = meta.story({
  name: 'Prefix - outline',
  render: (args: Args) => html`
    <style>
      .bq-story-tag {
        display: flex;
        gap: var(--bq-spacing-s);
      }
    </style>
    <div class="bq-story-tag">
      <!-- Default -->
      ${Template({ ...args, text: 'Default', icon: 'alarm' })}
      <!-- Success -->
      ${Template({
        ...args,
        color: 'success',
        text: 'Success',
        icon: 'check-circle',
      })}
      <!-- Info -->
      ${Template({ ...args, color: 'info', text: 'Info', icon: 'info' })}
      <!-- Error -->
      ${Template({
        ...args,
        color: 'error',
        text: 'Error',
        icon: 'warning-diamond',
      })}
      <!-- Warning -->
      ${Template({
        ...args,
        color: 'warning',
        text: 'Warning',
        icon: 'warning',
      })}
      <!-- Gray -->
      ${Template({
        ...args,
        color: 'gray',
        text: 'Gray',
        icon: 'video-camera-slash',
      })}
    </div>
  `,
  args: {
    variant: 'outline',
  },
});

import type { Args } from '@storybook/web-components-vite';
import { classMap } from 'lit/directives/class-map.js';
import { html } from 'lit-html';
import { fn } from 'storybook/test';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-tab-group.mdx';

const { controls, argTypes } = getComponentControls('bq-tab-group');

interface TabGroupStoryArgs {
  tabs?: { id: number; label: string; disabled?: boolean }[];
  icons?: string[];
}

const meta = preview.type<{ args: TabGroupStoryArgs }>().meta({
  title: 'Components/Tabs',
  component: 'bq-tab-group',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    size: 'medium',
    'debounce-time': 0,
    value: '5',
    orientation: 'horizontal',
    placement: 'start',
    'disable-divider': false,
    // Not part of the public API, so we don't want to expose it in the docs
    tabs: [
      { id: 1, label: 'First' },
      { id: 2, label: 'Second' },
      { id: 3, label: 'Long name' },
      { id: 4, label: 'Four', disabled: true },
      { id: 5, label: 'Five' },
      { id: 6, label: 'Six' },
      { id: 7, label: 'Seven' },
      { id: 8, label: 'Eight' },
    ],
    // Events
    bqChange: fn(),
    bqFocus: fn(),
    bqBlur: fn(),
  },
});

const Template = (args: Args) => {
  return html`
    <style>
      .bq-story-tab-group {
        gap: var(--bq-spacing-xs2);
      }

      .bq-story-tab-group--vertical {
        display: flex;
      }

      /* Only has an effect together with --vertical, the only modifier that makes the container flex */
      .bq-story-tab-group--placement-end {
        flex-direction: row-reverse;
      }

      .bq-story-tab-group__tabs--horizontal {
        margin-block-end: var(--bq-spacing-m);
      }

      .bq-story-tab-group > div {
        height: 20rem;
        width: 100%;
        flex: 1 1 0%;
        border-style: dashed;
        border-color: var(--bq-stroke--primary);
        background-color: var(--bq-ui--alt);
      }

      .bq-story-tab-group h3 {
        margin: var(--bq-spacing-l);
      }
    </style>
    <main
      class=${classMap({
        'bq-story-tab-group': true,
        'bq-story-tab-group--vertical': args.orientation === 'vertical',
        'bq-story-tab-group--placement-end': args.placement === 'end',
      })}
    >
      <bq-tab-group
        class=${classMap({
          'bq-story-tab-group__tabs--horizontal': args.orientation !== 'vertical',
        })}
        value=${args.value}
        debounce-time=${args['debounce-time']}
        .size=${args.size}
        .orientation=${args.orientation}
        .placement=${args.placement}
        ?disable-divider=${args['disable-divider']}
        @bqChange=${args.bqChange}
        @bqFocus=${args.bqFocus}
        @bqBlur=${args.bqBlur}
      >
        ${args.tabs.map(
          (tab, index) => html`
            <bq-tab tab-id=${tab.id} ?disabled=${tab.disabled}>
              ${tab.label}
              ${
                args.icons
                  ? html`<bq-icon
                    name="${args.icons[index % args.icons.length]}"
                    slot="icon"
                  ></bq-icon>`
                  : null
              }
            </bq-tab>
          `,
        )}
      </bq-tab-group>
      <div>
        <h3>Tab content</h3>
      </div>
    </main>
  `;
};

export const Default = meta.story({
  render: Template,
});

export const Vertical = meta.story({
  render: Template,
  args: {
    orientation: 'vertical',
  },
});

export const Icon = meta.story({
  render: Template,
  args: {
    icons: [
      'pulse',
      'bell',
      'airplane-in-flight',
      'airplane-tilt',
      'align-right-simple',
      'anchor',
      'anchor-simple',
      'android-logo',
    ],
  },
});

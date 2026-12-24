import type { Args } from '@storybook/web-components-vite';
import { html } from 'lit-html';

import { isChromatic, skipSnapshotParameters } from '../../../../.storybook/chromatic-parameters';
import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-progress.mdx';

const { controls, argTypes } = getComponentControls('bq-progress');

const meta = preview.meta({
  title: 'Components/Progress',
  component: 'bq-progress',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
    chromatic: {
      disableSnapshot: isChromatic(), // Skip snapshots in Chromatic due to animation
    },
  },
  argTypes,
  args: {
    value: 0,
    indeterminate: false,
    thickness: 'medium',
    type: 'default',
    'border-shape': 'rounded',
    label: false,
    'enable-tooltip': false,
  },
});

const Template = (args: Args) => {
  // In Chromatic environment, make sure indeterminate is always false
  const indeterminate = isChromatic() ? false : args.indeterminate;

  return html`
    <style>
      .bq-story-progress {
        inline-size: 16rem;
      }
    </style>
    <div class="bq-story-progress">
      <bq-progress
        value=${args.value}
        ?indeterminate=${indeterminate}
        thickness=${args.thickness}
        type=${args.type}
        border-shape=${args['border-shape']}
        ?label=${args.label}
        ?enable-tooltip=${args['enable-tooltip']}
      ></bq-progress>
    </div>
  `;
};

export const Default = meta.story({
  render: Template,
  args: {
    value: 10,
  },
  parameters: skipSnapshotParameters,
});

export const LargeThickness = meta.story({
  render: Template,
  args: {
    value: 20,
    thickness: 'large',
  },
  parameters: skipSnapshotParameters,
});

export const ErrorState = meta.story({
  name: 'Error',
  render: Template,
  args: {
    value: 40,
    type: 'error',
  },
  parameters: skipSnapshotParameters,
});

export const BorderShape = meta.story({
  render: Template,
  args: {
    value: 80,
    'border-shape': 'square',
  },
  parameters: skipSnapshotParameters,
});

export const WithLabel = meta.story({
  render: Template,
  args: {
    value: 60,
    label: true,
  },
  parameters: skipSnapshotParameters,
});

export const WithTooltip = meta.story({
  render: Template,
  args: {
    value: 80,
    'enable-tooltip': true,
  },
  parameters: skipSnapshotParameters,
});

export const Indeterminate = meta.story({
  render: Template,
  args: {
    indeterminate: true,
  },
  parameters: skipSnapshotParameters,
});

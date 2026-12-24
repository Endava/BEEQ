import type { Args } from '@storybook/web-components-vite';
import { html } from 'lit-html';

import { isChromatic, skipSnapshotParameters } from '../../../../.storybook/chromatic-parameters';
import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-spinner.mdx';

const { controls, argTypes } = getComponentControls('bq-spinner', ['text']);

const meta = preview.type<{ args: { text?: string } }>().meta({
  title: 'Components/Spinner',
  component: 'bq-spinner',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
    layout: 'centered',
    chromatic: {
      disableSnapshot: isChromatic(), // Skip snapshot in Chromatic due to animation
    },
  },
  argTypes: {
    ...argTypes,
    text: { control: 'text' },
  },
  args: {
    animation: true,
    'text-position': 'bellow',
    size: 'large',
    // Not part of the component
    text: 'Loading...',
  },
});

const Template = (args: Args) => {
  // In Chromatic environment, always set animation to false
  const animation = isChromatic() ? false : args.animation;

  return html`
    <bq-spinner
      ?animation=${animation}
      size=${args.size}
      text-position=${args['text-position']}
    >
      <span>${args.text}</span>
    </bq-spinner>
  `;
};

export const Large = meta.story({
  render: Template,
  parameters: skipSnapshotParameters,
});

export const Medium = meta.story({
  render: Template,
  args: {
    size: 'medium',
  },
  parameters: skipSnapshotParameters,
});

export const Small = meta.story({
  render: Template,
  args: {
    size: 'small',
  },
  parameters: skipSnapshotParameters,
});

export const CustomIcon = meta.story({
  render: (args: Args) => {
    // In Chromatic environment, always set animation to false
    const animation = isChromatic() ? false : args.animation;

    return html`
      <bq-spinner
        ?animation=${animation}
        size=${args.size}
        text-position=${args['text-position']}
      >
        <bq-icon name="spinner-gap" slot="icon"></bq-icon>
        <span>${args.text}</span>
      </bq-spinner>
    `;
  },
  parameters: skipSnapshotParameters,
});

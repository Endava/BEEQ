import type { Args } from '@storybook/web-components-vite';
import { html } from 'lit-html';
import { fn } from 'storybook/test';

import { skipSnapshotParameters } from '../../../../.storybook/chromatic-parameters';
import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import { getRandomFromArray } from '../../../shared/utils';
import { TOAST_TYPE } from '../bq-toast.types';
import mdx from './bq-toast.mdx';

const { controls, argTypes } = getComponentControls('bq-toast');

const meta = preview.type<{ args: { text?: string } }>().meta({
  title: 'Components/Toast',
  component: 'bq-toast',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    border: 's',
    type: 'info',
    placement: 'bottom-center',
    'hide-icon': false,
    open: false,
    time: 3000,
    text: 'This is a message',
    // Events
    bqShow: fn(),
    bqHide: fn(),
  },
});

const Template = (args: Args) => {
  const onToastHide = (event) => {
    args.bqHide(event);
    event.preventDefault();
  };

  return html`
    <style>
      .bq-story-toast {
        margin-block-end: var(--bq-spacing-xs2);
      }
    </style>
    ${TOAST_TYPE.map(
      (type) => html`
        <div class="bq-story-toast">
          <bq-toast
            border=${args.border}
            type=${type}
            ?hide-icon=${args['hide-icon']}
            ?open=${args.open}
            time=${args.time}
            placement=${args.placement}
            @bqShow=${args.bqShow}
            @bqHide=${onToastHide}
          >
            ${args.text}
            ${type === 'custom' ? html`<bq-icon slot="icon" size="24" name="star-bold"></bq-icon>` : null}
          </bq-toast>
        </div>
      `,
    )}
  `;
};

export const Default = meta.story({
  render: Template,
  argTypes: {
    type: { control: 'select', table: { disable: true } },
    time: { control: 'number', table: { disable: true } },
    open: { control: 'boolean', table: { disable: true } },
  },
  args: {
    open: true,
  },
  parameters: skipSnapshotParameters,
});

const CustomIconTemplate = (args: Args) => {
  const onToastHide = (event) => {
    args.bqHide(event);
    event.preventDefault();
  };

  return html`
    <bq-toast
      border=${args.border}
      type=${args.type}
      ?hide-icon=${args['hide-icon']}
      ?open=${args.open}
      time=${args.time}
      placement=${args.placement}
      @bqShow=${args.bqShow}
      @bqHide=${onToastHide}
    >
      ${args.text}
      <bq-icon slot="icon" size="24" name="star-bold"></bq-icon>
    </bq-toast>
  `;
};

export const Custom = meta.story({
  render: CustomIconTemplate,
  args: {
    type: 'success',
    open: true,
  },
});

const StackableTemplate = (args: Args) => {
  const toggleToast = async () => {
    const toast = document.createElement('bq-toast');

    const [type] = getRandomFromArray(TOAST_TYPE as unknown as unknown[], 1);

    Object.assign(toast, {
      border: args.border,
      type: type,
      hideIcon: args['hide-icon'],
      time: args.time,
      open: args.open,
      placement: args.placement,
      innerHTML: args.text,
    });

    document.body.append(toast);

    await toast.toast();
  };

  return html` <bq-button @bqClick=${toggleToast}>Toggle toast</bq-button> `;
};

export const Stackable = meta.story({
  render: StackableTemplate,
  argTypes: {
    type: { control: 'select', table: { disable: true } },
    open: { control: 'boolean', table: { disable: true } },
  },
  args: {},
});

import type { Args } from '@storybook/web-components-vite';
import { html, nothing } from 'lit-html';
import { fn } from 'storybook/test';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import { getRandomFromArray } from '../../../shared/utils';
import { NOTIFICATION_TYPE } from '../bq-notification.types';
import mdx from './bq-notification.mdx';

const { controls, argTypes } = getComponentControls('bq-notification');

const meta = preview.type<{ args: { customIcon?: boolean } }>().meta({
  title: 'Components/Notification',
  component: 'bq-notification',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    'auto-dismiss': false,
    'disable-close': false,
    'hide-icon': false,
    border: 's',
    open: false,
    time: 3000,
    type: 'info',
    // Not part of the component API, but used for the story
    customIcon: false,
    // Events
    bqShow: fn(),
    bqHide: fn(),
    bqAfterOpen: fn(),
    bqAfterClose: fn(),
  },
});

const Template = (args: Args) => html`
  <style>
    .bq-story-notification {
      display: flex;
      flex-direction: row;
      gap: 1rem;
    }
    .bq-story-notification [slot="footer"] {
      display: flex;
      gap: var(--bq-spacing-xs);
    }
  </style>
  <div class="bq-story-notification">
    <bq-notification
      ?auto-dismiss=${args['auto-dismiss']}
      ?disable-close=${args['disable-close']}
      ?hide-icon=${args['hide-icon']}
      border=${args.border}
      ?open=${args.open}
      time=${args.time}
      type=${args.type}
      @bqShow=${args.bqShow}
      @bqHide=${args.bqHide}
      @bqAfterOpen=${args.bqAfterOpen}
      @bqAfterClose=${args.bqAfterClose}
    >
      ${args.customIcon ? html`<bq-icon name="thumbs-up" slot="icon"></bq-icon>` : nothing}
      Title
    </bq-notification>

    <bq-notification
      ?auto-dismiss=${args['auto-dismiss']}
      ?disable-close=${args['disable-close']}
      ?hide-icon=${args['hide-icon']}
      border=${args.border}
      ?open=${args.open}
      time=${args.time}
      type=${args.type}
      @bqShow=${args.bqShow}
      @bqHide=${args.bqHide}
      @bqAfterOpen=${args.bqAfterOpen}
      @bqAfterClose=${args.bqAfterClose}
    >
      ${args.customIcon ? html`<bq-icon name="thumbs-up" slot="icon"></bq-icon>` : nothing}
      Title
      <span slot="body">
        This is some description text text
        <a class="bq-link" href="https://example.com">Link</a>
      </span>
    </bq-notification>

    <bq-notification
      ?auto-dismiss=${args['auto-dismiss']}
      ?disable-close=${args['disable-close']}
      ?hide-icon=${args['hide-icon']}
      border=${args.border}
      ?open=${args.open}
      time=${args.time}
      type=${args.type}
      @bqShow=${args.bqShow}
      @bqHide=${args.bqHide}
      @bqAfterOpen=${args.bqAfterOpen}
      @bqAfterClose=${args.bqAfterClose}
    >
      ${args.customIcon ? html`<bq-icon name="thumbs-up" slot="icon"></bq-icon>` : nothing}
      Title
      <span slot="body">
        This is some description text text
        <a class="bq-link" href="https://example.com">Link</a>
      </span>
      <div slot="footer">
        <bq-button appearance="primary" size="small"> Button </bq-button>
        <bq-button appearance="link" size="small"> Button </bq-button>
      </div>
    </bq-notification>
  </div>
`;

export const Default = meta.story({
  render: Template,
  args: {
    open: true,
  },
});

export const ErrorType = meta.story({
  name: 'Error',
  render: Template,
  args: {
    open: true,
    type: 'error',
  },
});

export const Neutral = meta.story({
  render: Template,
  args: {
    open: true,
    type: 'neutral',
  },
});

export const Success = meta.story({
  render: Template,
  args: {
    open: true,
    type: 'success',
  },
});

export const Warning = meta.story({
  render: Template,
  args: {
    open: true,
    type: 'warning',
  },
});

export const CustomIcon = meta.story({
  render: Template,
  args: {
    open: true,
    customIcon: true,
  },
});

export const Stacked = meta.story({
  render: (args: Args) => {
    const onButtonClick = () => {
      const [type] = getRandomFromArray(NOTIFICATION_TYPE as unknown as string[], 1);
      const notification = Object.assign(document.createElement('bq-notification'), {
        type,
        autoDismiss: args['auto-dismiss'],
        disableClose: args['disable-close'],
        hideIcon: args['hide-icon'],
        border: args.border,
        time: args.time,
        innerHTML: `
          Title
          <span slot="body">
            Here goes the description for the <strong>${type} notification</strong><br />
            You can also add a <a class="bq-link" href="https://example.com">Link</a>
          </span>
        `,
      });

      notification.addEventListener('bqShow', args.bqShow);
      notification.addEventListener('bqHide', args.bqHide);
      notification.addEventListener('bqAfterOpen', args.bqAfterOpen);
      notification.addEventListener('bqAfterClose', args.bqAfterClose);

      document.body.append(notification);
      return (notification as HTMLBqNotificationElement).toast();
    };

    return html`
      <style>
        .bq-story-notification-stacked__summary {
          margin-block-end: 0;
        }
        .bq-story-notification-stacked__note {
          margin-block-end: 1.5rem;
        }
      </style>
      <p class="bq-story-notification-stacked__summary">
        The notification component creates and manages the notification portal,
        a fixed-position element that allows for stacking multiple notifications
        vertically.
      </p>
      <p class="bq-story-notification-stacked__note">
        Only one instance of the notification portal exists and it is added or
        removed from the DOM as required when notifications are displayed.
      </p>
      <bq-button @bqClick=${onButtonClick}>Open notification</bq-button>
    `;
  },
  args: {
    'auto-dismiss': true,
    time: 3500,
  },
});

import type { Args } from '@storybook/web-components-vite';
import { html, nothing } from 'lit-html';
import { ifDefined } from 'lit-html/directives/if-defined.js';
import { fn } from 'storybook/test';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-option.mdx';

const { controls, argTypes } = getComponentControls('bq-option');

const meta = preview.type<{ args: { iconPrefix?: string; iconSuffix?: string } }>().meta({
  title: 'Components/Option',
  component: 'bq-option',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    'all-selected-label': 'All selected',
    disabled: false,
    'display-value': undefined,
    hidden: false,
    checkbox: false,
    expanded: false,
    indeterminate: false,
    selected: false,
    'selected-count-label': '{count} selected',
    'show-selection-summary': true,
    value: undefined,
    iconPrefix: undefined,
    iconSuffix: undefined,
    // Events
    bqBlur: fn(),
    bqFocus: fn(),
    bqClick: fn(),
    bqEnter: fn(),
    bqSelect: fn(),
  },
});

const TemplateList = (args: Args) => html`
  <bq-option-list @bqSelect=${args.bqSelect}> ${args.children} </bq-option-list>
`;

const Template = (args: Args) => {
  const bqIconPrefix = args.iconPrefix ? html`<bq-icon name=${args.iconPrefix} slot="prefix"></bq-icon>` : nothing;
  const bqIconSuffix = args.iconSuffix ? html`<bq-icon name=${args.iconSuffix} slot="suffix"></bq-icon>` : nothing;

  return html`
    <bq-option
      ?disabled=${args.disabled}
      ?hidden=${args.hidden}
      ?checkbox=${args.checkbox}
      all-selected-label=${ifDefined(args['all-selected-label'])}
      display-value=${ifDefined(args['display-value'])}
      ?expanded=${args.expanded}
      ?indeterminate=${args.indeterminate}
      ?selected=${args.selected}
      selected-count-label=${ifDefined(args['selected-count-label'])}
      ?show-selection-summary=${args['show-selection-summary']}
      value=${ifDefined(args.value)}
      @bqBlur=${args.bqBlur}
      @bqFocus=${args.bqFocus}
      @bqClick=${args.bqClick}
      @bqEnter=${args.bqEnter}
    >
      ${bqIconPrefix}
      <span>${args.text}</span>
      ${bqIconSuffix}
      ${
        ifDefined(args.nestedChildren)
          ? html`
            <!-- Nested options -->
            ${args.nestedChildren}
          `
          : nothing
      }
    </bq-option>
  `;
};

export const Default = meta.story({
  render: (args: Args) =>
    html` ${TemplateList({
      ...args,
      children: html`
        <!-- Option 1 -->
        ${Template({
          ...args,
          text: 'User profile',
          iconPrefix: 'user',
          value: 'user',
        })}
        <!-- Option 2 -->
        ${Template({
          ...args,
          text: 'Change password',
          iconPrefix: 'lock-simple',
          value: 'changepassword',
        })}
        <!-- Option 3 -->
        ${Template({
          ...args,
          text: 'Close session',
          iconPrefix: 'sign-out',
          value: 'logout',
        })}
      `,
    })}`,
});

export const Active = meta.story({
  render: (args: Args) =>
    html` ${TemplateList({
      ...args,
      children: html`
        <!-- Option 1 -->
        ${Template({
          ...args,
          selected: true,
          text: 'User profile',
          iconPrefix: 'user',
          value: 'user',
        })}
        <!-- Option 2 -->
        ${Template({
          ...args,
          text: 'Change password',
          iconPrefix: 'lock-simple',
          value: 'changepassword',
        })}
        <!-- Option 3 -->
        ${Template({
          ...args,
          text: 'Close session',
          iconPrefix: 'sign-out',
          value: 'logout',
        })}
      `,
    })}`,
});

export const Checkbox = meta.story({
  render: (args: Args) =>
    html`${TemplateList({
      ...args,
      children: html`
        ${Template({
          ...args,
          checkbox: true,
          text: 'User profile',
          value: 'user',
        })}
        ${Template({
          ...args,
          checkbox: true,
          selected: true,
          text: 'Change password',
          value: 'changepassword',
        })}
      `,
    })}`,
});

export const LongCheckboxLabels = meta.story({
  render: (args: Args) => html`
    <div style="width: 260px; max-width: 100%;">
      ${TemplateList({
        ...args,
        children: html`
          ${Template({
            ...args,
            checkbox: true,
            selected: true,
            text: 'A very long option label that exceeds the available dropdown width',
            value: 'long-option',
          })}
          ${Template({
            ...args,
            checkbox: true,
            text: 'Another long option label with an icon at the end',
            iconSuffix: 'user',
            value: 'long-option-with-suffix',
          })}
          ${Template({
            ...args,
            checkbox: true,
            text: 'Short label',
            value: 'short-option',
          })}
        `,
      })}
    </div>
  `,
});

export const Nested = meta.story({
  render: (args: Args) => html`
    ${TemplateList({
      ...args,
      children: html`
        <!-- Option 1 -->
        ${Template({
          ...args,
          expanded: true,
          text: 'Frontend',
          value: 'frontend',
          nestedChildren: html`
            <bq-option slot="options" value="react">React</bq-option>
            <bq-option slot="options" value="stencil">Stencil</bq-option>
          `,
        })}
      `,
    })}
  `,
});

export const NestedSelectionStates = meta.story({
  render: (args: Args) => html`
    ${TemplateList({
      ...args,
      children: html`
        <!-- Option 1 -->
        ${Template({
          ...args,
          checkbox: true,
          expanded: true,
          indeterminate: true,
          selected: true,
          text: 'Frontend',
          value: 'frontend',
          nestedChildren: html`
            <bq-option checkbox selected slot="options" value="react"
              >React</bq-option
            >
            <bq-option checkbox slot="options" value="stencil"
              >Stencil</bq-option
            >
          `,
        })}
        <!-- Option 2 -->
        ${Template({
          ...args,
          checkbox: true,
          expanded: true,
          selected: true,
          text: 'Backend',
          value: 'backend',
          nestedChildren: html`
            <bq-option checkbox selected slot="options" value="node"
              >Node.js</bq-option
            >
            <bq-option checkbox selected slot="options" value="dotnet"
              >.NET</bq-option
            >
          `,
        })}
      `,
    })}
  `,
});

export const Disabled = meta.story({
  render: (args: Args) =>
    html` ${TemplateList({
      ...args,
      children: html`
        <!-- Option 1 -->
        ${Template({
          ...args,
          text: 'User profile',
          iconPrefix: 'user',
          value: 'user',
        })}
        <!-- Option 2 -->
        ${Template({
          ...args,
          disabled: true,
          text: 'Admin Dashboard',
          iconPrefix: 'layout',
          value: 'admin',
        })}
        <!-- Option 3 -->
        ${Template({
          ...args,
          text: 'Change password',
          iconPrefix: 'lock-simple',
          value: 'changepassword',
        })}
        <!-- Option 4 -->
        ${Template({
          ...args,
          text: 'Close session',
          iconPrefix: 'sign-out',
          value: 'logout',
        })}
      `,
    })}`,
});

export const WithSuffix = meta.story({
  render: (args) => html`
    ${TemplateList({
      ...args,
      children: html`
        <!-- Option 1 -->
        ${Template({
          ...args,
          text: 'User profile',
          iconSuffix: 'user',
          value: 'user',
        })}
        <!-- Option 2 -->
        ${Template({
          ...args,
          text: 'Admin Dashboard',
          iconSuffix: 'layout',
          value: 'admin',
        })}
        <!-- Option 3 -->
        ${Template({
          ...args,
          text: 'Change password',
          iconSuffix: 'lock-simple',
          value: 'changepassword',
        })}
        <!-- Option 4 -->
        ${Template({
          ...args,
          text: 'Close session',
          iconSuffix: 'sign-out',
          value: 'logout',
        })}
      `,
    })}
  `,
});

export const WithOptionGroup = meta.story({
  render: (args) => html`
    ${TemplateList({
      ...args,
      children: html`
        <bq-option-group>
          <span slot="header-label">Sport</span>
          <!-- Option 1 -->
          ${Template({
            ...args,
            text: 'Running',
            iconPrefix: 'sneaker-move',
            value: 'running',
          })}
          <!-- Option 2 -->
          ${Template({
            ...args,
            text: 'Hiking',
            iconPrefix: 'boot',
            value: 'hiking',
          })}
          <!-- Option 3 -->
          ${Template({
            ...args,
            text: 'Biking',
            iconPrefix: 'person-simple-bike',
            value: 'biking',
          })}
          <!-- Option 4 -->
          ${Template({
            ...args,
            text: 'Swimming',
            iconPrefix: 'swimming-pool',
            value: 'swimming',
          })}
        </bq-option-group>
        <bq-option-group>
          <span slot="header-label">Food</span>
          <!-- Option 1 -->
          ${Template({
            ...args,
            text: 'Pizza',
            iconPrefix: 'pizza',
            value: 'pizza',
          })}
          <!-- Option 2 -->
          ${Template({
            ...args,
            text: 'Hamburger',
            iconPrefix: 'hamburger',
            value: 'hamburger',
          })}
          <!-- Option 3 -->
          ${Template({
            ...args,
            text: 'Cookie',
            iconPrefix: 'cookie',
            value: 'cookie',
          })}
          <!-- Option 4 -->
          ${Template({
            ...args,
            text: 'Ice-cream',
            iconPrefix: 'ice-cream',
            value: 'ice-cream',
          })}
        </bq-option-group>
      `,
    })}
  `,
});

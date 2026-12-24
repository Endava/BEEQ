import type { Args } from '@storybook/web-components-vite';
import { html, nothing } from 'lit-html';
import { ifDefined } from 'lit-html/directives/if-defined.js';

import preview from '../../../../.storybook/preview';
import { createInputArgs, inputArgTypes, inputControls } from './bq-input.shared';
import mdxSearch from './bq-search.mdx';

const meta = preview.type<{ args: { showPrefix?: boolean; showSuffix?: boolean } }>().meta({
  component: 'bq-input',
  argTypes: inputArgTypes,
  title: 'Components/Search',
  parameters: {
    controls: inputControls,
    docs: {
      page: mdxSearch,
    },
  },
  args: {
    ...createInputArgs(),
    placeholder: 'Search...',
    showPrefix: true,
    type: 'search',
  },
});

const Template = (args: Args) => {
  return html`
    <bq-input
      autocapitalize=${ifDefined(args.autocapitalize)}
      autocomplete=${ifDefined(args.autocomplete)}
      autocorrect=${ifDefined(args.autocorrect)}
      ?autofocus=${args.autofocus}
      clear-button-label=${args['clear-button-label']}
      debounce-time=${args['debounce-time']}
      ?disable-clear=${args['disable-clear']}
      ?disabled=${args.disabled}
      form=${ifDefined(args.form)}
      form-validation-message=${ifDefined(args['form-validation-message'])}
      inputmode=${ifDefined(args.inputmode)}
      max=${ifDefined(args.max)}
      maxlength=${ifDefined(args.maxlength)}
      min=${ifDefined(args.min)}
      minlength=${ifDefined(args.minlength)}
      name=${ifDefined(args.name)}
      pattern=${ifDefined(args.pattern)}
      placeholder=${args.placeholder}
      ?readonly=${args.readonly}
      ?required=${args.required}
      step=${ifDefined(args.step)}
      type=${ifDefined(args.type)}
      validation-status=${args['validation-status']}
      value=${ifDefined(args.value)}
      @bqBlur=${args.bqBlur}
      @bqChange=${args.bqChange}
      @bqClear=${args.bqClear}
      @bqFocus=${args.bqFocus}
      @bqInput=${args.bqInput}
    >
      ${args.showPrefix ? html`<bq-icon name="magnifying-glass" slot="prefix"></bq-icon>` : nothing}
    </bq-input>
  `;
};

export const Default = meta.story({
  render: Template,
});

export const Value = meta.story({
  render: Template,
  args: {
    value: 'Value to search',
  },
});

export const Disabled = meta.story({
  render: Template,
  args: {
    disabled: true,
  },
});

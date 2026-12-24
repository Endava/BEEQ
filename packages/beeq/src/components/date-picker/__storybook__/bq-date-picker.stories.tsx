import type { Args } from '@storybook/web-components-vite';
import { html, nothing } from 'lit-html';
import { ifDefined } from 'lit-html/directives/if-defined.js';
import { createRef, ref } from 'lit-html/directives/ref.js';
import { fn } from 'storybook/test';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-date-picker.mdx';

const { controls, argTypes } = getComponentControls('bq-date-picker');

interface DatePickerStoryArgs {
  customDisallowedDate?: string;
  hasLabelTooltip?: boolean;
  noLabel?: boolean;
  optionalLabel?: boolean;
  showPrefix?: boolean;
  showSuffix?: boolean;
}

const meta = preview.type<{ args: DatePickerStoryArgs }>().meta({
  title: 'Components/Date picker',
  component: 'bq-date-picker',
  parameters: {
    controls: { ...controls, exclude: ['placeholder', 'isDateDisallowed'] },
    docs: {
      page: mdx,
    },
  },
  argTypes: {
    ...argTypes,
    'first-day-of-week': { control: 'number' },
    formatOptions: { control: 'object' },
    locale: { control: 'text' },
  },
  args: {
    autofocus: false,
    'calendar-button-label': 'Open calendar',
    'clear-button-label': 'Clear value',
    'disable-clear': false,
    disabled: false,
    distance: 8,
    'first-day-of-week': 1,
    form: undefined,
    'form-validation-message': undefined,
    // Left undefined so the component can pick its precision-appropriate default.
    // Stories that need a specific format pass it explicitly (see `FormatOptions`).
    formatOptions: undefined,
    'initial-view': 'days',
    isDateDisallowed: undefined,
    locale: 'en-GB',
    max: undefined,
    min: undefined,
    months: 1,
    'months-per-view': 'single',
    name: 'bq-date-picker',
    open: false,
    'panel-height': 'auto',
    placement: 'bottom-end',
    precision: 'day',
    required: false,
    'show-outside-days': false,
    skidding: 0,
    strategy: 'absolute',
    type: 'single',
    'validation-status': 'none',
    value: undefined,
    customDisallowedDate: undefined,
    hasLabelTooltip: false,
    noLabel: false,
    optionalLabel: false,
    showPrefix: false,
    showSuffix: false,
    // Events
    bqBlur: fn(),
    bqChange: fn(),
    bqClear: fn(),
    bqFocus: fn(),
    bqViewChange: fn(),
  },
});

const Template = (args: Args) => {
  const tooltipTemplate = args.hasLabelTooltip
    ? html`
        <bq-tooltip>
          <bq-icon name="info" slot="trigger"></bq-icon>
          You can provide more context detail by adding a tooltip to the label.
        </bq-tooltip>
      `
    : nothing;

  const labelTemplate = html`
    <label slot=${ifDefined(!args.optionalLabel ? 'label' : null)}>
      Date picker label ${tooltipTemplate}
    </label>
  `;

  const label = !args.optionalLabel
    ? labelTemplate
    : html`
        <div slot="label">
          ${labelTemplate}
          <span>Optional</span>
        </div>
      `;

  const dateDisallowed = (date: Date): boolean => {
    if (!args.customDisallowedDate) return false;
    // Format the date value to YYYY-MM-DD
    const dateString = date.toLocaleDateString('fr-CA');
    return args.customDisallowedDate.replace(/\s+/g, '').split(',').includes(dateString);
  };

  const isDateDisallowed = args.isDateDisallowed ?? dateDisallowed;

  const style = args.hasLabelTooltip
    ? html`
        <style>
          bq-date-picker {
            margin-block-start: -10rem;
            inline-size: 75vw;
          }
        </style>
      `
    : nothing;

  return html`
    <style>
      .bq-story-date-picker label {
        display: flex;
        flex-grow: 1;
        align-items: center;
      }
      .bq-story-date-picker div[slot="label"] {
        display: flex;
        flex: 1 1 0%;
      }
      .bq-story-date-picker bq-tooltip {
        margin-inline-start: var(--bq-spacing-xs);
      }
    </style>
    ${style}
    <bq-date-picker
      class="bq-story-date-picker"
      ?autofocus=${args.autofocus}
      calendar-button-label=${ifDefined(args['calendar-button-label'])}
      clear-button-label=${ifDefined(args['clear-button-label'])}
      ?disable-clear=${args['disable-clear']}
      ?disabled=${args.disabled}
      distance=${ifDefined(args.distance)}
      first-day-of-week=${ifDefined(args['first-day-of-week'])}
      form=${ifDefined(args.form)}
      form-validation-message=${ifDefined(args['form-validation-message'])}
      .formatOptions=${args.formatOptions}
      initial-view=${ifDefined(args['initial-view'])}
      .isDateDisallowed=${isDateDisallowed}
      locale=${ifDefined(args.locale)}
      max=${ifDefined(args.max)}
      min=${ifDefined(args.min)}
      months=${ifDefined(args.months)}
      months-per-view=${ifDefined(args['months-per-view'])}
      name=${ifDefined(args.name)}
      ?open=${args.open}
      panel-height=${ifDefined(args['panel-height'])}
      placement=${ifDefined(args.placement)}
      precision=${ifDefined(args.precision)}
      ?required=${args.required}
      ?show-outside-days=${args['show-outside-days']}
      skidding=${ifDefined(args.skidding)}
      strategy=${ifDefined(args.strategy)}
      type=${ifDefined(args.type)}
      validation-status=${ifDefined(args['validation-status'])}
      value=${ifDefined(args.value)}
      @bqBlur=${args.bqBlur}
      @bqChange=${args.bqChange}
      @bqClear=${args.bqClear}
      @bqFocus=${args.bqFocus}
      @bqViewChange=${args.bqViewChange}
    >
      ${!args.noLabel ? label : nothing}
      ${args.showPrefix ? html`<bq-icon name="user-circle" slot="prefix"></bq-icon>` : nothing}
      ${args.showSuffix ? html`<bq-icon name="arrow-down" slot="suffix"></bq-icon>` : nothing}
    </bq-date-picker>
  `;
};

export const Default = meta.story({
  render: Template,
});

export const Open = meta.story({
  render: Template,
  args: { open: true },
});

export const ScrollableDialog = meta.story({
  name: 'Focus outline in a scrollable dialog',
  render: (args) => {
    const dialog = createRef<HTMLBqDialogElement>();

    return html`
      <style>
        .bq-story-date-picker-dialog::part(body) {
          max-block-size: 12rem;
          padding-block-end: 0;
        }
        .bq-story-date-picker-dialog__intro {
          min-block-size: 18rem;
        }
      </style>
      <bq-button @bqClick=${() => dialog.value?.show()}>Open dialog</bq-button>
      <bq-dialog class="bq-story-date-picker-dialog" ${ref(dialog)}>
        <h5 class="bold" slot="title">Date picker focus outline</h5>
        <div class="bq-story-date-picker-dialog__intro">
          <p>
            Scroll to the bottom, then focus or open the date picker. Check that
            its outline is visible on every side.
          </p>
        </div>
        ${Template({
          ...args,
          name: 'dialog-date',
          value: '2026-05-15',
          placement: 'top-end',
        })}
        <bq-button slot="footer" @bqClick=${() => dialog.value?.hide()}
          >Close</bq-button
        >
      </bq-dialog>
    `;
  },
});

/* ------------------------------ Selection types ---------------------------- */

export const SingleDate = meta.story({
  render: Template,
  args: { open: true, type: 'single', value: '2026-05-15' },
});

export const Range = meta.story({
  render: Template,
  args: {
    open: true,
    type: 'range',
    months: 2,
    value: '2026-05-15/2026-06-10',
  },
});

export const Multi = meta.story({
  render: Template,
  args: {
    open: true,
    type: 'multi',
    months: 2,
    value: '2026-05-05 2026-05-15 2026-05-25 2026-06-08',
  },
});

export const InitialValue = meta.story({
  render: (args) => html`
    <style>
      .bq-story-date-picker-grid {
        display: grid;
        grid-template-columns: repeat(1, minmax(0, 1fr));
        gap: var(--bq-spacing-m);
      }
      .bq-story-date-picker-grid > div {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      @media (min-width: 640px) {
        .bq-story-date-picker-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
    </style>
    <div class="bq-story-date-picker-grid">
      <!-- Default (single) -->
      <div>
        <p>Default date picker</p>
        ${Template({
          ...args,
          value: '2026-05-25',
          name: 'bq-date-picker-default',
          noLabel: true,
        })}
      </div>
      <!-- Range -->
      <div>
        <p>Range date picker</p>
        ${Template({
          ...args,
          value: '2026-12-20/2027-01-10',
          name: 'bq-date-picker-range',
          type: 'range',
          months: 2,
          noLabel: true,
        })}
      </div>
      <!-- Multi -->
      <div>
        <p>Multi date picker</p>
        ${Template({
          ...args,
          value: '2026-05-08 2026-05-22 2026-06-04 2026-06-18 2026-05-16 2026-05-30 2026-06-12 2026-06-26',
          name: 'bq-date-picker-multi',
          type: 'multi',
          months: 2,
          noLabel: true,
        })}
      </div>
    </div>
  `,
});

/* ------------------------------- Constraints ------------------------------- */

export const MinMax = meta.story({
  name: 'Min and Max allowed dates',
  render: Template,
  args: {
    open: true,
    min: '2026-05-01',
    max: '2026-05-31',
    value: '2026-05-15',
  },
});

export const DisallowedDates = meta.story({
  name: 'Disallowed dates',
  render: Template,
  args: {
    open: true,
    isDateDisallowed: (date: Date) => {
      const dateString = date.toLocaleDateString('fr-CA');
      return ['2026-05-05', '2026-05-06', '2026-05-15', '2026-05-16'].includes(dateString);
    },
    value: '2026-05-10',
  },
});

export const Disabled = meta.story({
  render: Template,
  args: { disabled: true, value: '2026-06-20' },
});

/* ---------------------------------- Views ---------------------------------- */

export const InitialMonthView = meta.story({
  name: 'Initial view: months',
  render: Template,
  args: { open: true, 'initial-view': 'months' },
});

export const InitialYearView = meta.story({
  name: 'Initial view: years',
  render: Template,
  args: { open: true, 'initial-view': 'years' },
});

/* --------------------------------- Precision -------------------------------- */

export const MonthPrecision = meta.story({
  name: 'Precision: month',
  render: Template,
  args: {
    open: true,
    precision: 'month',
    value: '2026-05',
    // Let the component pick its precision default ({ month: 'long', year: 'numeric' })
    formatOptions: undefined,
  },
});

export const YearPrecision = meta.story({
  name: 'Precision: year',
  render: Template,
  args: {
    open: true,
    precision: 'year',
    value: '2026',
    formatOptions: undefined,
  },
});

export const MonthPrecisionRange = meta.story({
  name: 'Precision: month + range',
  render: Template,
  args: {
    open: true,
    precision: 'month',
    type: 'range',
    value: '2026-03/2026-08',
    formatOptions: undefined,
  },
});

export const MonthPrecisionMulti = meta.story({
  name: 'Precision: month + multi',
  render: Template,
  args: {
    open: true,
    precision: 'month',
    type: 'multi',
    value: '2026-01 2026-03 2026-05 2026-07 2026-10 2026-12',
    formatOptions: undefined,
  },
});

export const YearPrecisionMulti = meta.story({
  name: 'Precision: year + multi',
  render: Template,
  args: {
    open: true,
    precision: 'year',
    type: 'multi',
    value: '2020 2022 2025 2027 2030',
    formatOptions: undefined,
  },
});

/* ------------------------- Localization & formatting ----------------------- */

export const Localized = meta.story({
  render: (args) => html`
    <style>
      .bq-story-date-picker-grid {
        display: grid;
        grid-template-columns: repeat(1, minmax(0, 1fr));
        gap: var(--bq-spacing-m);
      }
      .bq-story-date-picker-grid > div {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      @media (min-width: 640px) {
        .bq-story-date-picker-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
    </style>
    <div class="bq-story-date-picker-grid">
      <div>
        <p>German (de-DE)</p>
        ${Template({
          ...args,
          locale: 'de-DE',
          'first-day-of-week': 1,
          value: '2026-05-15',
          noLabel: true,
        })}
      </div>
      <div>
        <p>Japanese (ja-JP)</p>
        ${Template({
          ...args,
          locale: 'ja-JP',
          'first-day-of-week': 0,
          value: '2026-05-15',
          noLabel: true,
        })}
      </div>
      <div>
        <p>French (fr-FR)</p>
        ${Template({
          ...args,
          locale: 'fr-FR',
          'first-day-of-week': 1,
          value: '2026-05-15',
          noLabel: true,
        })}
      </div>
    </div>
  `,
});

export const FormatOptions = meta.story({
  name: 'Custom display format',
  render: (args) => html`
    <style>
      .bq-story-date-picker-format-options {
        display: grid;
        grid-template-columns: repeat(1, minmax(0, 1fr));
        gap: var(--bq-spacing-m);
      }
      .bq-story-date-picker-format-options > div {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      @media (min-width: 640px) {
        .bq-story-date-picker-format-options {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    </style>
    <div class="bq-story-date-picker-format-options">
      <div>
        <p>
          Numeric &mdash;
          <code>{ day: '2-digit', month: '2-digit', year: 'numeric' }</code>
        </p>
        ${Template({
          ...args,
          value: '2026-05-15',
          name: 'bq-date-picker-fmt-numeric',
          formatOptions: { day: '2-digit', month: '2-digit', year: 'numeric' },
          noLabel: true,
        })}
      </div>
      <div>
        <p>
          Long month &mdash;
          <code>{ day: 'numeric', month: 'long', year: 'numeric' }</code>
        </p>
        ${Template({
          ...args,
          value: '2026-05-15',
          name: 'bq-date-picker-fmt-long',
          formatOptions: { day: 'numeric', month: 'long', year: 'numeric' },
          noLabel: true,
        })}
      </div>
      <div>
        <p>Full date style &mdash; <code>{ dateStyle: 'full' }</code></p>
        ${Template({
          ...args,
          value: '2026-05-15',
          name: 'bq-date-picker-fmt-full',
          formatOptions: { dateStyle: 'full' },
          noLabel: true,
        })}
      </div>
      <div>
        <p>
          Weekday + short month &mdash;
          <code
            >{ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
            }</code
          >
        </p>
        ${Template({
          ...args,
          value: '2026-05-15',
          name: 'bq-date-picker-fmt-weekday',
          formatOptions: {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          },
          noLabel: true,
        })}
      </div>
    </div>
  `,
});

export const RTL = meta.story({
  render: (args) => html`<div dir="rtl">${Template(args)}</div>`,
  args: { open: true, locale: 'ar-EG', value: '2026-05-15' },
});

/* ------------------------------ Label variants ----------------------------- */

export const Optional = meta.story({
  name: 'Label with "Optional"',
  render: Template,
  args: { optionalLabel: true, value: '2026-10-10' },
});

export const Tooltip = meta.story({
  name: 'Label with "Info tooltip"',
  render: Template,
  args: { hasLabelTooltip: true, value: '2026-09-11' },
  parameters: { layout: 'centered' },
});

/* -------------------------------- Validation ------------------------------- */

export const ValidationStatus = meta.story({
  name: 'Validation',
  render: (args) => html`
    <style>
      .bq-story-date-picker-grid {
        display: grid;
        grid-template-columns: repeat(1, minmax(0, 1fr));
        gap: var(--bq-spacing-m);
      }
      .bq-story-date-picker-grid > div {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      @media (min-width: 640px) {
        .bq-story-date-picker-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
    </style>
    <div class="bq-story-date-picker-grid">
      <div>
        <p>Error</p>
        ${Template({
          ...args,
          value: '2026-05-25',
          name: 'bq-date-picker-error',
          'validation-status': 'error',
          noLabel: true,
        })}
      </div>
      <div>
        <p>Success</p>
        ${Template({
          ...args,
          value: '2026-06-25',
          name: 'bq-date-picker-success',
          'validation-status': 'success',
          noLabel: true,
        })}
      </div>
      <div>
        <p>Warning</p>
        ${Template({
          ...args,
          value: '2026-07-25',
          name: 'bq-date-picker-warning',
          'validation-status': 'warning',
          noLabel: true,
        })}
      </div>
    </div>
  `,
});

/* ---------------------------- Form integration ----------------------------- */

export const WithForm = meta.story({
  name: 'Form integration',
  render: () => {
    const handleFormSubmit = (ev: Event) => {
      ev.preventDefault();
      const form = ev.target as HTMLFormElement;
      const formData = new FormData(form);
      const formValues = Object.fromEntries(formData.entries());

      const codeElement = document.getElementById('form-data-2');
      if (!codeElement) return;
      codeElement.textContent = JSON.stringify(formValues, null, 2);
    };

    return html`
      <style>
        .bq-story-date-picker-form {
          display: grid;
          grid-auto-columns: auto;
          grid-template-columns: repeat(1, minmax(0, 1fr));
          row-gap: var(--bq-spacing-l);
        }
        .bq-story-date-picker-form h4 {
          margin-block-end: var(--bq-spacing-m);
        }
        .bq-story-date-picker-form form {
          display: flex;
          flex-direction: column;
          row-gap: var(--bq-spacing-m);
        }
        .bq-story-date-picker-form label[slot="label"] {
          display: flex;
          flex-grow: 1;
          align-items: center;
        }
        .bq-story-date-picker-form__row {
          display: grid;
          grid-template-columns: repeat(1, minmax(0, 1fr));
          row-gap: var(--bq-spacing-m);
        }
        .bq-story-date-picker-form__actions {
          display: flex;
          justify-content: flex-end;
          column-gap: var(--bq-spacing-s);
        }
        .bq-story-date-picker-form__data::part(wrapper) {
          height: 100%;
        }
        .bq-story-date-picker-form .language-javascript {
          overflow-x: scroll;
          white-space: pre;
          border-radius: var(--bq-radius--s);
        }
        .bq-story-date-picker-form code {
          border-radius: var(--bq-radius--s);
        }
        @media (min-width: 640px) {
          .bq-story-date-picker-form {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            column-gap: var(--bq-spacing-l);
          }
          .bq-story-date-picker-form__row {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            column-gap: var(--bq-spacing-m);
          }
        }
      </style>
      <link
        rel="stylesheet"
        href="https://unpkg.com/@highlightjs/cdn-assets@11.10.0/styles/night-owl.min.css"
      />

      <div class="bq-story-date-picker-form">
        <bq-card>
          <h4>Travel information</h4>
          <form @submit=${handleFormSubmit}>
            <bq-input
              name="fullName"
              value="Brad Bernie Beckett"
              autocomplete="name"
              required
            >
              <label slot="label">Full Name</label>
            </bq-input>
            <div class="bq-story-date-picker-form__row">
              <bq-input
                name="passportNumber"
                value="052763786"
                autocomplete="bday-year"
                required
              >
                <label slot="label">Passport number</label>
              </bq-input>
              <bq-date-picker
                name="passportExpiration"
                value="2034-05-20"
                form-validation-message="Please, you must provide your passport expiration date"
                type="single"
                required
              >
                <label slot="label">Expiration date</label>
              </bq-date-picker>
            </div>
            <bq-date-picker
              name="tripDate"
              form-validation-message="Please, tell us when you are planning to travel"
              value="2026-12-25/2027-01-10"
              type="range"
              months="2"
              required
            >
              <label slot="label">Travel dates</label>
            </bq-date-picker>
            <div class="bq-story-date-picker-form__actions">
              <bq-button appearance="secondary" type="reset">Cancel</bq-button>
              <bq-button type="submit">Save</bq-button>
            </div>
          </form>
        </bq-card>
        <bq-card class="bq-story-date-picker-form__data">
          <h4>Form Data</h4>
          <div class="language-javascript">
            // Handle form submit<br />
            const form = ev.target as HTMLFormElement;<br />
            const formData = new FormData(form);<br />
            const formValues = Object.fromEntries(formData.entries());
          </div>
          <pre>
            <code id="form-data-2">
              { // submit the form to see the data here }
            </code>
          </pre>
        </bq-card>
      </div>

      <script type="module">
        import hljs from "https://unpkg.com/@highlightjs/cdn-assets@11.10.0/es/highlight.min.js";
        import javascript from "https://unpkg.com/@highlightjs/cdn-assets@11.10.0/es/languages/javascript.min.js";

        hljs.registerLanguage("javascript", javascript);
        hljs.highlightAll();

        document
          .querySelectorAll("div.language-javascript")
          .forEach((block) => {
            hljs.highlightElement(block);
          });
      </script>
    `;
  },
});

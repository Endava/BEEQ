import type { Args } from '@storybook/web-components-vite';
import { html, nothing } from 'lit-html';
import { ifDefined } from 'lit-html/directives/if-defined.js';
import { createRef, ref } from 'lit-html/directives/ref.js';
import { fn } from 'storybook/test';

import { skipSnapshotParameters } from '../../../../.storybook/chromatic-parameters';
import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from './bq-time-picker.mdx';

const { controls, argTypes } = getComponentControls('bq-time-picker');

interface TimePickerStoryArgs {
  noLabel?: boolean;
  optionalLabel?: boolean;
  showPrefix?: boolean;
  showSuffix?: boolean;
}

const meta = preview.type<{ args: TimePickerStoryArgs }>().meta({
  title: 'Components/Time picker',
  component: 'bq-time-picker',
  parameters: {
    controls: { ...controls, exclude: ['nowProvider'] },
    docs: {
      page: mdx,
    },
  },
  argTypes: {
    ...argTypes,
    labels: { control: 'object' },
    locale: { control: 'text' },
  },
  args: {
    autofocus: false,
    'disable-clear': false,
    'disable-now': false,
    disabled: false,
    distance: 8,
    form: undefined,
    'form-validation-message': undefined,
    'hour-format': '24',
    'hour-step': 1,
    labels: undefined,
    locale: 'en-GB',
    max: undefined,
    min: undefined,
    'minute-step': 1,
    name: 'bq-time-picker',
    nowProvider: undefined,
    open: false,
    'panel-height': 'auto',
    placement: 'bottom-end',
    precision: 'minute',
    readonly: false,
    'require-confirm': false,
    required: false,
    'second-step': 1,
    skidding: 0,
    strategy: 'fixed',
    'validation-status': 'none',
    value: undefined,
    noLabel: false,
    optionalLabel: false,
    showPrefix: false,
    showSuffix: false,
    // Events
    bqBlur: fn(),
    bqChange: fn(),
    bqClear: fn(),
    bqFocus: fn(),
  },
});

const Template = (args: Args) => {
  const labelTemplate = html`
    <label slot=${ifDefined(args.optionalLabel ? undefined : 'label')}>
      Time picker label
    </label>
  `;

  const label = args.optionalLabel
    ? html`
        <div slot="label">
          ${labelTemplate}
          <span>Optional</span>
        </div>
      `
    : labelTemplate;

  return html`
    <style>
      .bq-story-time-picker label {
        display: flex;
        flex-grow: 1;
        align-items: center;
      }
      .bq-story-time-picker div[slot="label"] {
        display: flex;
        flex: 1 1 0%;
      }
    </style>
    <bq-time-picker
      class="bq-story-time-picker"
      ?autofocus=${args.autofocus}
      ?disable-clear=${args['disable-clear']}
      ?disable-now=${args['disable-now']}
      ?disabled=${args.disabled}
      distance=${ifDefined(args.distance)}
      form=${ifDefined(args.form)}
      form-validation-message=${ifDefined(args['form-validation-message'])}
      hour-format=${ifDefined(args['hour-format'])}
      hour-step=${ifDefined(args['hour-step'])}
      .labels=${args.labels}
      locale=${ifDefined(args.locale)}
      max=${ifDefined(args.max)}
      min=${ifDefined(args.min)}
      minute-step=${ifDefined(args['minute-step'])}
      name=${ifDefined(args.name)}
      .nowProvider=${args.nowProvider}
      ?open=${args.open}
      panel-height=${ifDefined(args['panel-height'])}
      placement=${ifDefined(args.placement)}
      precision=${ifDefined(args.precision)}
      ?readonly=${args.readonly}
      ?require-confirm=${args['require-confirm']}
      ?required=${args.required}
      second-step=${ifDefined(args['second-step'])}
      skidding=${ifDefined(args.skidding)}
      strategy=${ifDefined(args.strategy)}
      validation-status=${ifDefined(args['validation-status'])}
      value=${ifDefined(args.value)}
      @bqBlur=${args.bqBlur}
      @bqChange=${args.bqChange}
      @bqClear=${args.bqClear}
      @bqFocus=${args.bqFocus}
    >
      ${args.noLabel ? nothing : label}
      ${args.showPrefix ? html`<bq-icon name="alarm" slot="prefix"></bq-icon>` : nothing}
      ${args.showSuffix ? html`<bq-icon name="clock-countdown" slot="suffix"></bq-icon>` : nothing}
    </bq-time-picker>
  `;
};

/** Lays out labelled variants side by side. */
const Grid = (items: { title: string; args: Args }[]) => html`
  <style>
    .bq-story-time-picker-grid {
      display: grid;
      grid-template-columns: repeat(1, minmax(0, 1fr));
      gap: var(--bq-spacing-m);
    }
    .bq-story-time-picker-grid > div {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    @media (min-width: 640px) {
      .bq-story-time-picker-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }
  </style>
  <div class="bq-story-time-picker-grid">
    ${items.map(
      ({ title, args }) => html`
        <div>
          <p>${title}</p>
          ${Template({ ...args, noLabel: true })}
        </div>
      `,
    )}
  </div>
`;

export const Default = meta.story({
  render: Template,
});

export const Open = meta.story({
  render: Template,
  args: { open: true, value: '09:30' },
});

export const ScrollableDialog = meta.story({
  name: 'Focus outline in a scrollable dialog',
  render: (args) => {
    const dialog = createRef<HTMLBqDialogElement>();

    return html`
      <style>
        .bq-story-time-picker-dialog::part(body) {
          max-block-size: 12rem;
          padding-block-end: 0;
        }
        .bq-story-time-picker-dialog__intro {
          min-block-size: 18rem;
        }
      </style>
      <bq-button @bqClick=${() => dialog.value?.show()}>Open dialog</bq-button>
      <bq-dialog class="bq-story-time-picker-dialog" ${ref(dialog)}>
        <h5 class="bold" slot="title">Time picker focus outline</h5>
        <div class="bq-story-time-picker-dialog__intro">
          <p>
            Scroll to the bottom, then focus or open the time picker. Check that
            its outline is visible on every side.
          </p>
        </div>
        ${Template({
          ...args,
          name: 'dialog-time',
          value: '09:30',
          placement: 'top-end',
        })}
        <bq-button slot="footer" @bqClick=${() => dialog.value?.hide()}
          >Close</bq-button
        >
      </bq-dialog>
    `;
  },
});

/* -------------------------------- Precision -------------------------------- */

export const Precision = meta.story({
  render: (args) =>
    Grid([
      {
        title: 'Hours',
        args: { ...args, name: 'tp-hour', precision: 'hour', value: '09:00' },
      },
      {
        title: 'Hours and minutes',
        args: {
          ...args,
          name: 'tp-minute',
          precision: 'minute',
          value: '09:30',
        },
      },
      {
        title: 'Hours, minutes and seconds',
        args: {
          ...args,
          name: 'tp-second',
          precision: 'second',
          value: '09:30:15',
        },
      },
    ]),
});

/* ----------------------------- Locale and format ---------------------------- */

export const HourFormat = meta.story({
  name: 'Hour format',
  render: (args) =>
    Grid([
      {
        title: '24-hour clock (default)',
        args: { ...args, name: 'tp-24', value: '14:30' },
      },
      {
        title: '12-hour clock (en-US)',
        args: {
          ...args,
          name: 'tp-12',
          'hour-format': '12',
          locale: 'en-US',
          value: '14:30',
        },
      },
    ]),
});

export const Localized = meta.story({
  render: (args) =>
    Grid([
      {
        title: 'German (de-DE)',
        args: {
          ...args,
          name: 'tp-de',
          locale: 'de-DE',
          precision: 'second',
          value: '14:30:15',
        },
      },
      {
        title: 'Korean (ko-KR)',
        args: {
          ...args,
          name: 'tp-ko',
          locale: 'ko-KR',
          'hour-format': '12',
          value: '14:30',
        },
      },
      {
        title: 'Arabic (ar-EG)',
        args: {
          ...args,
          name: 'tp-ar',
          locale: 'ar-EG',
          'hour-format': '12',
          value: '14:30',
        },
      },
    ]),
});

export const CustomLabels = meta.story({
  name: 'Custom labels',
  render: Template,
  args: {
    open: true,
    'hour-format': '12',
    labels: {
      hour: 'Heure',
      minute: 'Minute',
      am: 'matin',
      pm: 'soir',
      period: 'Moment',
      now: 'Maintenant',
      clear: 'Effacer',
      confirm: 'Valider',
      openPanel: "Ouvrir le sélecteur d'heure",
      panelLabel: "Choisir l'heure",
    },
    locale: 'fr-FR',
    value: '14:30',
  },
});

export const RTL = meta.story({
  render: (args) => html`<div dir="rtl">${Template(args)}</div>`,
  args: { open: true, 'hour-format': '12', locale: 'ar-EG', value: '14:30' },
});

/* -------------------------------- Constraints ------------------------------- */

export const MinMax = meta.story({
  name: 'Min and max allowed times',
  render: Template,
  args: { open: true, min: '09:30', max: '17:00', value: '12:00' },
  // The Now button is enabled or disabled depending on the time the snapshot is taken.
  parameters: { ...skipSnapshotParameters },
});

export const Steps = meta.story({
  render: Template,
  args: { open: true, 'minute-step': 15, value: '10:45' },
});

/* ----------------------------- Confirm and Now ----------------------------- */

export const UtcNow = meta.story({
  name: 'Now in UTC',
  render: Template,
  args: {
    open: true,
    nowProvider: () => new Date().toISOString().slice(11, 19),
  },
});

export const RequireConfirm = meta.story({
  name: 'Require confirmation',
  render: Template,
  args: { open: true, 'require-confirm': true, value: '09:30' },
});

export const WithoutNow = meta.story({
  name: 'Without the Now button',
  render: Template,
  args: { open: true, 'disable-now': true, value: '09:30' },
});

/* ---------------------------------- States --------------------------------- */

export const Disabled = meta.story({
  render: Template,
  args: { disabled: true, value: '09:30' },
});

export const Readonly = meta.story({
  name: 'Read-only',
  render: Template,
  args: { readonly: true, value: '09:30' },
});

export const WithPrefix = meta.story({
  name: 'With prefix and suffix',
  render: Template,
  args: { showPrefix: true, showSuffix: true, value: '09:30' },
});

export const DisableClear = meta.story({
  name: 'Without the clear button',
  render: Template,
  args: { 'disable-clear': true, value: '09:30' },
});

export const Optional = meta.story({
  name: 'Label with "Optional"',
  render: Template,
  args: { optionalLabel: true },
});

export const ValidationStatus = meta.story({
  name: 'Validation',
  render: (args) =>
    Grid([
      {
        title: 'Error',
        args: {
          ...args,
          name: 'tp-error',
          'validation-status': 'error',
          value: '09:30',
        },
      },
      {
        title: 'Success',
        args: {
          ...args,
          name: 'tp-success',
          'validation-status': 'success',
          value: '09:30',
        },
      },
      {
        title: 'Warning',
        args: {
          ...args,
          name: 'tp-warning',
          'validation-status': 'warning',
          value: '09:30',
        },
      },
    ]),
});

/* ----------------------------- Form integration ---------------------------- */

export const WithForm = meta.story({
  name: 'Form integration',
  render: () => {
    const handleFormSubmit = (ev: Event) => {
      ev.preventDefault();
      const formData = new FormData(ev.target as HTMLFormElement);
      const output = document.getElementById('time-picker-form-data');
      if (!output) return;
      output.textContent = JSON.stringify(Object.fromEntries(formData.entries()), null, 2);
    };

    return html`
      <style>
        .bq-story-time-picker-form {
          display: grid;
          grid-auto-columns: auto;
          grid-template-columns: repeat(1, minmax(0, 1fr));
          row-gap: var(--bq-spacing-l);
        }
        .bq-story-time-picker-form h4 {
          margin-block-end: var(--bq-spacing-m);
        }
        .bq-story-time-picker-form form {
          display: flex;
          flex-direction: column;
          row-gap: var(--bq-spacing-m);
        }
        .bq-story-time-picker-form label[slot="label"] {
          display: flex;
          flex-grow: 1;
          align-items: center;
        }
        .bq-story-time-picker-form__row {
          display: grid;
          grid-template-columns: repeat(1, minmax(0, 1fr));
          row-gap: var(--bq-spacing-m);
        }
        .bq-story-time-picker-form__actions {
          display: flex;
          justify-content: flex-end;
          column-gap: var(--bq-spacing-s);
        }
        .bq-story-time-picker-form__data::part(wrapper) {
          height: 100%;
        }
        .bq-story-time-picker-form .language-javascript {
          overflow-x: scroll;
          white-space: pre;
          border-radius: var(--bq-radius--s);
        }
        .bq-story-time-picker-form code {
          border-radius: var(--bq-radius--s);
        }
        @media (min-width: 640px) {
          .bq-story-time-picker-form {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            column-gap: var(--bq-spacing-l);
          }
          .bq-story-time-picker-form__row {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            column-gap: var(--bq-spacing-m);
          }
        }
      </style>
      <link
        rel="stylesheet"
        href="https://unpkg.com/@highlightjs/cdn-assets@11.10.0/styles/night-owl.min.css"
      />

      <div class="bq-story-time-picker-form">
        <bq-card>
          <h4>Book a meeting room</h4>
          <form @submit=${handleFormSubmit}>
            <div class="bq-story-time-picker-form__row">
              <bq-time-picker
                name="start"
                min="08:00"
                max="18:00"
                minute-step="15"
                value="09:00"
                form-validation-message="Please, choose a start time between 08:00 and 18:00"
                required
              >
                <label slot="label">Start time</label>
              </bq-time-picker>
              <bq-time-picker
                name="end"
                min="08:00"
                max="18:00"
                minute-step="15"
                require-confirm
                required
              >
                <label slot="label">End time</label>
              </bq-time-picker>
            </div>
            <div class="bq-story-time-picker-form__actions">
              <bq-button appearance="secondary" type="reset">Reset</bq-button>
              <bq-button type="submit">Book</bq-button>
            </div>
          </form>
        </bq-card>
        <bq-card class="bq-story-time-picker-form__data">
          <h4>Form data</h4>
          <div class="language-javascript">
            // Handle form submit<br />
            const form = ev.target as HTMLFormElement;<br />
            const formData = new FormData(form);<br />
            const formValues = Object.fromEntries(formData.entries());
          </div>
          <pre>
            <code id="time-picker-form-data">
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

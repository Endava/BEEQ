import { fn } from 'storybook/test';

import { getComponentControls } from '../../../../.storybook/controls';

const { controls, argTypes } = getComponentControls('bq-input');

export const inputControls = controls;
export const inputArgTypes = {
  ...argTypes,
  // A number control cannot represent step="any".
  step: { control: 'text' as const },
};

// Each story file gets its own event spies.
export const createInputArgs = () => ({
  autocapitalize: 'off',
  autocomplete: 'off',
  autofocus: false,
  'clear-button-label': 'Clear value',
  'disable-clear': false,
  disabled: false,
  'debounce-time': 0,
  form: undefined,
  inputmode: 'text',
  max: undefined,
  maxlength: undefined,
  min: undefined,
  minlength: undefined,
  name: 'bq-input',
  pattern: undefined,
  readonly: false,
  required: false,
  step: undefined,
  type: 'text' as const,
  placeholder: 'Placeholder',
  'validation-status': 'none',
  value: undefined,
  // Events
  bqBlur: fn(),
  bqChange: fn(),
  bqClear: fn(),
  bqFocus: fn(),
  bqInput: fn(),
});

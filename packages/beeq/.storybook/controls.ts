import type { Meta } from '@storybook/web-components-vite';

import { getComponentApi } from './manifest';

function isStringLiteralUnion(type?: string): boolean {
  if (!type?.includes('|')) return false;
  return type.split('|').every((value) => /^('[^']*'|"[^"]*")$/.test(value.trim()));
}

export function getComponentControls(tagName: string, additionalControls: string[] = []) {
  const { component, attributes, properties, methods } = getComponentApi(tagName);
  const controlInputs = [...attributes, ...properties];
  const include = [...controlInputs.map(({ name }) => name), ...additionalControls];
  const argTypes: NonNullable<Meta['argTypes']> = {};

  for (const input of controlInputs) {
    // Storybook infers the options from parsedType. Only override the widget for literal unions.
    const type = input.parsedType?.text ?? input.type?.text;
    if (isStringLiteralUnion(type)) {
      argTypes[input.name] = { control: 'select' };
    }
  }

  // Storybook filters by display name, so e.g. the "label" shadow part also matches the label attribute.
  const nonControlEntries = {
    slot: component.slots,
    part: component.cssParts,
    state: component.cssStates,
    event: component.events,
    method: methods,
  };
  for (const [suffix, entries] of Object.entries(nonControlEntries)) {
    for (const { name } of entries ?? []) {
      const displayName = name || 'default';
      if (include.includes(displayName)) {
        argTypes[`${displayName}-${suffix}`] = { table: { disable: true } };
      }
    }
  }

  return { controls: { include }, argTypes };
}

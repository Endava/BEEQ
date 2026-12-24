import { PureArgsTable } from '@storybook/addon-docs/blocks';
import { createElement, type ReactElement } from 'react';

import { getComponentApi, getMethodSignature } from './manifest';

// Read the public API directly from the manifest so story-only args stay out of the docs.
export function ManifestTable({ tagName }: { tagName: string }): ReactElement {
  const { component, attributes, properties, methods } = getComponentApi(tagName);
  const groups = {
    attributes,
    properties,
    methods,
    events: component.events,
    slots: component.slots,
    'css shadow parts': component.cssParts,
    'css custom properties': component.cssProperties,
    'css states': component.cssStates,
  };
  const rows = Object.fromEntries(
    Object.entries(groups).flatMap(([category, items]) =>
      (items ?? []).map((item) => [
        `${category}:${item.name}`,
        {
          name: item.name || 'default',
          description: item.description,
          table: {
            category,
            type: { summary: category === 'methods' ? getMethodSignature(item) : item.type?.text },
            defaultValue: { summary: item.default },
          },
        },
      ]),
    ),
  );
  return createElement(PureArgsTable, { rows });
}

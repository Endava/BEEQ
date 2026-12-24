import type { Args } from '@storybook/web-components-vite';
import { html } from 'lit-html';
import { ifDefined } from 'lit-html/directives/if-defined.js';

import { getComponentControls } from '../../../../.storybook/controls';
import preview from '../../../../.storybook/preview';
import mdx from '../../accordion/__storybook__/bq-accordion.mdx';

const { controls, argTypes } = getComponentControls('bq-accordion-group');

const meta = preview.meta({
  title: 'Components/Accordion',
  component: 'bq-accordion-group',
  parameters: {
    controls,
    docs: {
      page: mdx,
    },
  },
  argTypes,
  args: {
    appearance: 'filled',
    'expand-all': false,
    'no-animation': false,
    multiple: false,
    size: 'medium',
  },
});

export const Group = meta.story({
  render: (args: Args) => html`
    <bq-accordion-group
      appearance=${ifDefined(args.appearance)}
      ?expand-all=${args['expand-all']}
      ?no-animation=${args['no-animation']}
      ?multiple=${args.multiple}
      size=${ifDefined(args.size)}
    >
      <bq-accordion size=${args.size}>
        <span slot="header">First</span>
        <div>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Itaque magnam
          corporis perferendis, architecto vel ullam officia officiis
          necessitatibus optio nam soluta labore libero debitis? Delectus enim
          quaerat laboriosam consequatur ea.
        </div>
      </bq-accordion>
      <bq-accordion expanded>
        <span slot="header">Second</span>
        <div>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Itaque magnam
          corporis perferendis, architecto vel ullam officia officiis
          necessitatibus optio nam soluta labore libero debitis? Delectus enim
          quaerat laboriosam consequatur ea.
        </div>
      </bq-accordion>
      <bq-accordion disabled>
        <span slot="header">Third</span>
        <div>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Itaque magnam
          corporis perferendis, architecto vel ullam officia officiis
          necessitatibus optio nam soluta labore libero debitis? Delectus enim
          quaerat laboriosam consequatur ea.
        </div>
      </bq-accordion>
      <bq-accordion>
        <span slot="header">Four</span>
        <div>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Itaque magnam
          corporis perferendis, architecto vel ullam officia officiis
          necessitatibus optio nam soluta labore libero debitis? Delectus enim
          quaerat laboriosam consequatur ea.
        </div>
      </bq-accordion>
    </bq-accordion-group>
  `,
  args: {},
});

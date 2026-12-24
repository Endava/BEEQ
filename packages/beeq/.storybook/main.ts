import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineMain } from '@storybook/web-components-vite/node';

const getAbsolutePath = (packageName: string) =>
  dirname(fileURLToPath(import.meta.resolve(join(packageName, 'package.json'))));

export default defineMain({
  framework: {
    name: getAbsolutePath('@storybook/web-components-vite'),
    options: {
      builder: {
        viteConfigPath: join(import.meta.dirname, '../vite.config.mts').replace(/\\/g, '/'),
      },
      customElementsManifest: '../cem/custom-elements.json',
    },
  },
  stories: ['../src/__storybook__/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: [
    getAbsolutePath('@storybook/addon-docs'),
    getAbsolutePath('@whitespace/storybook-addon-html'),
    getAbsolutePath('@storybook/addon-a11y'),
    getAbsolutePath('@chromatic-com/storybook'),
  ],
  staticDirs: [
    { from: '../../../dist/beeq/www/assets', to: '/assets' },
    { from: '../../../dist/beeq/www/scripts', to: '/scripts' },
    { from: '../../../dist/beeq/dist/beeq', to: '/beeq' },
    { from: './assets/css', to: '/css' },
  ],
  docs: {
    defaultName: 'Overview',
  },
  managerHead: (head) => `
    ${head}
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <meta name="robots" content="noindex" />
    <link rel="stylesheet" type="text/css" href="css/font.css" />
    <link rel="stylesheet" type="text/css" href="css/storybook.css" />
  `,
  previewHead: (head) => `
    ${head}
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <link rel="stylesheet" type="text/css" href="css/font.css" />
    <link rel="stylesheet" type="text/css" href="css/preview.css" />
    <link rel="stylesheet" type="text/css" href="beeq/beeq.css" />
    <script type="module" src="beeq/beeq.esm.js"></script>
    <script type="text/javascript">
      document.addEventListener('touchstart', function () {}, false);
    </script>
  `,
  storySorts: [{ order: ['Welcome', "What's new", 'Foundation', 'Components'] }],
});

import { resolve } from 'node:path';

import { angularOutputTarget as angular } from '@stencil/angular-output-target';
import type { Config } from '@stencil/core';
import { reactOutputTarget as react } from '@stencil/react-output-target';
import { sass } from '@stencil/sass';
import { vueOutputTarget as vue } from '@stencil/vue-output-target';

import { angularValueAccessorBindings, vueComponentModels } from './src/tools';

const namespace = 'beeq';
const componentCorePackage = `@${namespace}/core`;
const customElementsDir = 'dist/components';
const resolvePath = (path: string) => resolve(__dirname, path).replaceAll('\\', '/');

export const config: Config = {
  namespace,
  taskQueue: 'async',
  buildDist: true,
  enableCache: true,
  cacheDir: resolvePath('../../.stencil'),
  sourceMap: true,
  tsconfig: resolvePath('./tsconfig.lib.json'),
  globalStyle: resolvePath('./src/global/styles/default.scss'),
  plugins: [
    sass({
      includePaths: [resolvePath('../../node_modules'), resolvePath('src/global/styles')],
      injectGlobalPaths: [resolvePath('src/global/styles/mixins/index.scss')],
      outputStyle: 'compressed',
      sourceMap: true,
      sourceMapEmbed: true,
      sourceMapContents: true,
      silenceDeprecations: ['import'],
    }),
  ],
  outputTargets: [
    { type: 'docs-readme' },
    {
      type: 'dist',
      copy: [
        { src: 'global/scripts', dest: 'scripts', warn: true },
        { src: '../README.md', dest: '../../README.md', warn: true },
        { src: '../cem/custom-elements.json', dest: '../../custom-elements.json', warn: true },
        { src: '../cem/beeq.html-custom-data.json', dest: '../beeq.html-custom-data.json', warn: true },
      ],
    },
    { type: 'dist-hydrate-script', dir: 'dist/hydrate' },
    {
      type: 'dist-custom-elements',
      customElementsExportBehavior: 'single-export-module',
      externalRuntime: false,
      dir: customElementsDir,
      minify: true,
    },
    {
      type: 'www',
      copy: [
        { src: 'global/assets', dest: 'assets' },
        { src: 'global/scripts', dest: 'scripts' },
      ],
      serviceWorker: null, // disable service workers
    },
    angular({
      /* --------------------------- Angular output target -------------------------- */
      componentCorePackage,
      outputType: 'component', // Generate many component wrappers tied to a single Angular module (lazy/hydrated approach)
      directivesProxyFile: resolvePath('../beeq-angular/src/directives/components.ts'),
      directivesArrayFile: resolvePath('../beeq-angular/src/directives/index.ts'),
      valueAccessorConfigs: angularValueAccessorBindings,
      inlineProperties: true,
      customElementsDir,
    }),
    angular({
      /* -------------------- Angular Standalone output target -------------------- */
      componentCorePackage,
      outputType: 'standalone', // Generate a component with the standalone flag set to true.
      directivesProxyFile: resolvePath('../beeq-angular/standalone/src/directives/components.ts'),
      directivesArrayFile: resolvePath('../beeq-angular/standalone/src/directives/index.ts'),
      valueAccessorConfigs: angularValueAccessorBindings,
      customElementsDir,
    }),
    react({
      /* --------------------------- React output target -------------------------- */
      outDir: resolvePath('../beeq-react/src/'),
      customElementsDir,
    }),
    react({
      /* ------------------------- React SSR output target ------------------------ */
      outDir: resolvePath('../beeq-react/ssr'),
      clientModule: '@beeq/react',
      hydrateModule: '@beeq/core/dist/hydrate',
      customElementsDir,
    }),
    vue({
      /* ---------------------------- Vue output target --------------------------- */
      componentCorePackage,
      proxiesFile: resolvePath('../beeq-vue/src/components.ts'),
      includeImportCustomElements: true,
      includePolyfills: false,
      includeDefineCustomElements: false,
      componentModels: vueComponentModels,
      // hydrateModule: '@beeq/core/dist/hydrate',
      customElementsDir,
    }),
  ],
  extras: {
    /**
     * Details:
     * https://stenciljs.com/docs/config-extras
     */
    enableImportInjection: true,
    experimentalScopedSlotChanges: true,
    experimentalSlotFixes: true,
  },
  testing: {
    browserHeadless: 'shell',
    browserArgs: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  },
  preamble: 'Built by Endavans\n© https://beeq.design - Apache 2 License.',
  watchIgnoredRegex: /(custom-elements\.)((d\.ts)|(json))$/g,
  devServer: {
    openBrowser: false,
    port: 8001,
    reloadStrategy: 'pageReload',
    strictPort: true,
  },
};

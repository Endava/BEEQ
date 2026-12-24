import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { createGeneratorSession } from '@wc-toolkit/cem-generator';
import { stencilPlugin } from '@wc-toolkit/cem-generator-stencil';
import { generateVsCodeCustomElementData } from 'custom-element-vs-code-integration';

import { beeqExamplesPlugin } from './scripts/cem/examples';
import { beeqPublicApiPlugin } from './scripts/cem/public-api';

const outputDir = join(import.meta.dirname, 'cem');

const generatorSession = createGeneratorSession({
  tsConfigPath: join(import.meta.dirname, 'tsconfig.lib.json'),
  include: ['src/components/**/*.tsx'],
  exclude: ['**/*.types.tsx', '**/__storybook__/**', '**/__test__/**', '**/__tests__/**'],
  plugins: [stencilPlugin(), beeqPublicApiPlugin(), beeqExamplesPlugin()],
  customJsDocTags: {
    dependency: { mappedName: 'dependencies', isArray: true },
  },
  modulePathResolver: {
    modulePathTemplate: (path, _name, tagName) => (tagName ? `dist/components/${tagName}.js` : path),
  },
});

function writeManifestFiles(manifest: ReturnType<typeof generatorSession.generate>) {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, 'custom-elements.json'), JSON.stringify(manifest, null, 2));
  // VS Code only accepts custom element declarations, while the CEM can also contain helpers.
  const modules = manifest.modules.map((module) => ({
    ...module,
    declarations: module.declarations?.filter((item) => item.kind === 'class' && 'customElement' in item),
  }));
  generateVsCodeCustomElementData(
    { ...manifest, modules },
    {
      outdir: outputDir,
      htmlFileName: 'beeq.html-custom-data.json',
      cssFileName: null,
    },
  );
}

if (process.argv.includes('--watch')) {
  const watcher = generatorSession.watch({
    root: join(import.meta.dirname, 'src/components'),
    onManifest: writeManifestFiles,
  });
  watcher.ready.then(() => console.log('Watching BEEQ components for manifest changes'));
} else {
  writeManifestFiles(generatorSession.generate());
}

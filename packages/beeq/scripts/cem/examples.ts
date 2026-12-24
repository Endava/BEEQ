import type { AnnotatorPlugin, ManifestPatch } from '@wc-toolkit/cem-generator';

// Keep the examples in the description for consumers that only render Markdown.
export function beeqExamplesPlugin(): AnnotatorPlugin {
  return {
    name: 'beeq-examples',
    afterManifest({ modules }) {
      const replaceByDeclaration: ManifestPatch['replaceByDeclaration'] = {};
      for (const { path, declarations } of modules) {
        for (const declaration of declarations) {
          const tags = declaration.customJsDocTags;
          if (!Array.isArray(tags)) continue;
          const examples = tags.filter(
            (tag): tag is { name: 'example'; text: string } => tag.name === 'example' && typeof tag.text === 'string',
          );
          if (!examples.length) continue;

          const figures = examples.map(({ text }) => {
            const [caption, ...code] = text.trim().split(/\r?\n/);
            return `<figure class="example"><figcaption>${caption}</figcaption>\n\n${code.join('\n')}\n\n</figure>`;
          });
          replaceByDeclaration[`${path}#${declaration.name}`] = {
            description: [declaration.description, '## Examples', ...figures].filter(Boolean).join('\n\n'),
            customJsDocTags: tags.filter((tag) => tag.name !== 'example'),
          };
        }
      }
      return { replaceByDeclaration };
    },
  };
}

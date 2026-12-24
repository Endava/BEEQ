import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { getComponentControls } from '../../.storybook/controls';
import { getComponentApi, getMethodSignature } from '../../.storybook/manifest';

const packageDir = resolve(import.meta.dirname, '../../../../dist/beeq');
const generatedDir = resolve(import.meta.dirname, '../../cem');
const readJson = <T = unknown>(file: string): T => JSON.parse(readFileSync(file, 'utf8'));

describe('Custom Elements Manifest', () => {
  it('published metadata matches Storybook and VS Code and resolves every component module', () => {
    const pkg = readJson<{ customElements: string }>(join(packageDir, 'package.json'));
    const manifest = readJson<typeof import('../../cem/custom-elements.json')>(join(packageDir, pkg.customElements));
    const htmlData = readJson<{ tags: { name: string }[] }>(join(packageDir, 'dist/beeq.html-custom-data.json'));
    expect(manifest).toStrictEqual(readJson(join(generatedDir, 'custom-elements.json')));
    expect(htmlData).toStrictEqual(readJson(join(generatedDir, 'beeq.html-custom-data.json')));

    const tagNames: string[] = [];
    for (const module of manifest.modules) {
      expect(existsSync(join(packageDir, module.path)), module.path).toBe(true);
      for (const entry of module.exports ?? []) {
        expect(entry.declaration.module, entry.name).toBe(module.path);
      }
      for (const declaration of module.declarations) {
        if (declaration.tagName) tagNames.push(declaration.tagName);
      }
    }
    expect(tagNames.length).toBeGreaterThan(0);
    expect(new Set(tagNames).size).toBe(tagNames.length);
    expect(htmlData.tags.map(({ name }) => name).sort()).toStrictEqual(tagNames.sort());
  });

  it('picker objects and callbacks remain JavaScript properties', () => {
    for (const [tag, names] of [
      ['bq-date-picker', ['formatOptions', 'isDateDisallowed']],
      ['bq-time-picker', ['nowProvider']],
    ] as const) {
      const { properties, attributes } = getComponentApi(tag);
      for (const name of names) {
        expect(properties, tag).toContainEqual(expect.objectContaining({ name }));
        expect(attributes, tag).not.toContainEqual(expect.objectContaining({ fieldName: name }));
      }
    }
  });

  it('button controls keep attributes and hide duplicate fields and shadow parts', () => {
    const { controls, argTypes } = getComponentControls('bq-button');
    expect(controls.include).toContain('justify-content');
    expect(controls.include).not.toContain('justifyContent');
    expect(controls.include).toContain('label');
    expect(argTypes['label-part'].table?.disable).toBe(true);
    expect(argTypes.appearance.control).toBe('select');
  });

  it('normalizes Stencil event emitters to DOM events', () => {
    const click = getComponentApi('bq-button').component.events?.find(({ name }) => name === 'bqClick');
    expect(click?.type?.text).toBe('CustomEvent<HTMLBqButtonElement>');
  });

  it.each([
    ['bq-select', 'reset', '(value: TSelectValue) => Promise<void>'],
    ['bq-steps', 'setCurrentStepItem', '(newCurrentStep: HTMLBqStepItemElement) => Promise<void>'],
  ])('includes parameters and return types for %s.%s', (tag, name, signature) => {
    const method = getComponentApi(tag).methods.find((member) => member.name === name);
    expect.assert(method, `Missing method ${tag}.${name}`);
    expect(getMethodSignature(method)).toBe(signature);
  });
});

import manifest from '../cem/custom-elements.json';

interface ManifestItem {
  description?: string;
  parameters?: { name: string; optional?: boolean; type?: { text: string } }[];
  return?: { type?: { text: string } };
  default?: string;
  name: string;
  type?: { text: string };
  parsedType?: { text: string };
}

interface ComponentDeclaration {
  tagName: string;
  attributes?: (ManifestItem & { fieldName?: string })[];
  members?: (ManifestItem & { kind: string })[];
  slots?: ManifestItem[];
  cssParts?: ManifestItem[];
  cssProperties?: ManifestItem[];
  cssStates?: ManifestItem[];
  events?: ManifestItem[];
}

const manifestModules = manifest.modules as { declarations?: ComponentDeclaration[] }[];
const componentsByTagName = new Map(
  manifestModules.flatMap(({ declarations }) => declarations ?? []).map((item) => [item.tagName, item]),
);

export const componentEventNames = new Set(
  [...componentsByTagName.values()].flatMap(({ events }) => events?.map(({ name }) => name) ?? []),
);

export function getComponentApi(tagName: string) {
  const component = componentsByTagName.get(tagName);
  if (!component) throw new Error(`Missing ${tagName} in the BEEQ custom elements manifest`);

  const { attributes = [], members = [] } = component;
  const attributeBackedFields = new Set(attributes.flatMap(({ fieldName, name }) => [name, fieldName ?? name]));
  const properties = members.filter(({ kind, name }) => kind === 'field' && !attributeBackedFields.has(name));
  const methods = members.filter(({ kind }) => kind === 'method');
  return { component, attributes, properties, methods };
}

export function getMethodSignature(method: ManifestItem) {
  const parameters = method.parameters?.map(
    ({ name, optional, type }) => `${name}${optional ? '?' : ''}: ${type?.text ?? 'unknown'}`,
  );
  return `(${parameters?.join(', ') ?? ''}) => ${method.return?.type?.text ?? 'unknown'}`;
}

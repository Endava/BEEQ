import type {
  AnnotatorPlugin,
  ClassFragment,
  ManifestPatch,
  ProgramContext,
  TypeScriptApi,
} from '@wc-toolkit/cem-generator';

type ManifestEvent = NonNullable<ClassFragment['events']>[number];
type AstNode = Parameters<TypeScriptApi['canHaveDecorators']>[0];
type PropType = ReturnType<ProgramContext['checker']['getTypeAtLocation']>[number];

// Stencil exposes EventEmitter<T> to authors and CustomEvent<T> to DOM consumers.
// JSDoc can replace the declared type with Event while parsedType still carries the payload.
function normalizeEvent(event: ManifestEvent): ManifestEvent {
  const emitter = [event.parsedType, event.type].find((type) => /^EventEmitter(?:<|$)/.test(type ?? ''));
  if (!emitter) return event;

  const type = emitter.replace(/^EventEmitter/, 'CustomEvent');
  return { ...event, type, parsedType: type };
}

// As in Stencil's propTypeFromTSType, a union can accept attributes if any branch is primitive.
function acceptsAttribute(type: PropType): boolean {
  if (type.isUnionType()) return type.getTypes().some(acceptsAttribute);
  if (type.isIntrinsicType()) return ['string', 'number', 'boolean', 'any'].includes(type.intrinsicName);
  return (
    type.isStringLiteralType() ||
    type.isNumberLiteralType() ||
    type.isBooleanLiteralType() ||
    type.isTemplateLiteralType() ||
    type.isStringMappingType()
  );
}

// Stencil exposes only decorated props and methods on the custom element.
function getPublicMembers(nodes: readonly AstNode[], { checker, typescript: ts }: ProgramContext) {
  const publicMemberNames = new Set<string>();
  const attributeFields = new Set<string>();
  for (const member of nodes) {
    if (!ts.canHaveDecorators(member) || !member.name) continue;
    const hasDecorator = (name: 'Prop' | 'Method') =>
      member.modifiers?.some(
        (modifier) =>
          ts.isDecorator(modifier) &&
          ts.isCallExpression(modifier.expression) &&
          modifier.expression.expression.getText() === name,
      );
    const isProp = hasDecorator('Prop');
    if (!isProp && !hasDecorator('Method')) continue;
    const name = member.name.getText();
    publicMemberNames.add(name);
    if (isProp && acceptsAttribute(checker.getTypeAtLocation(member))) attributeFields.add(name);
  }

  return { publicMemberNames, attributeFields };
}

export function beeqPublicApiPlugin(): AnnotatorPlugin {
  return {
    name: 'beeq-public-api',
    afterManifest({ modules }, context) {
      const { program, typescript: ts } = context;
      const replaceByDeclaration: ManifestPatch['replaceByDeclaration'] = {};
      for (const { source, path, declarations } of modules) {
        const file = source && program.getSourceFile(source);
        if (!file) throw new Error(`Cannot read Stencil component source: ${source}`);

        file.forEachChild((node) => {
          if (!ts.isClassDeclaration(node) || !node.name) return;
          const declaration = declarations.find((item) => item.tagName && item.name === node.name.text);
          if (!declaration) return;

          const { publicMemberNames, attributeFields } = getPublicMembers(node.members, context);
          const members = declaration.members?.filter((member) => publicMemberNames.has(member.name));
          // The detector can emit attributes even when the corresponding field is @internal.
          const publicFields = new Set(members?.map(({ name }) => name));
          const attributes = declaration.attributes?.filter(
            ({ fieldName }) =>
              typeof fieldName === 'string' && publicFields.has(fieldName) && attributeFields.has(fieldName),
          );
          replaceByDeclaration[`${path}#${declaration.name}`] = {
            members,
            attributes,
            events: declaration.events?.map(normalizeEvent),
          };
        });
      }
      return { replaceByDeclaration };
    },
  };
}

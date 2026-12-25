/**
 * What each name in a file can hold, for the class rule in ./classes.mjs: the
 * values the file sets it to, and whether anything else can set it too.
 */
import ts from "typescript";

/** An attribute or prop that carries classes. */
export const CLASS_NAME = /^class$|[cC]lassName$/;

/** Parentheses and type assertions, which leave a value as it is. */
const isWrapper = (node) =>
  ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node);

/** The value itself, out of its parentheses and type assertions. */
export function unwrap(node) {
  let inner = node;
  while (isWrapper(inner)) inner = inner.expression;
  return inner;
}

/** The array methods that add an item. */
const ADDS_ITEM = /^(push|unshift|splice|fill)$/;

/**
 * What a name can hold.
 * @typedef {object} Name
 * @property {ts.Node[]} values What this file sets it to.
 * @property {boolean} isOpen Something this reader can't follow can set it too.
 * @property {boolean} isClassProp It is a className prop, read where it is passed.
 * @property {boolean} [isProps] It is a component's props, or the rest of them, everywhere it is used.
 */

/**
 * Every name in a file. Looked up file-wide, not by scope, so two uses of one
 * name are read together: that can fail a class too many, never pass one unread.
 * @returns {Map<string, Name>}
 */
export function readNames(file) {
  const names = new Map();
  const nameOf = (id) => {
    if (!names.has(id.text)) names.set(id.text, { values: [], isOpen: false, isClassProp: false });
    return names.get(id.text);
  };
  /** The name an import, an assignment or a call sets: `MAP` in `MAP.small = …`. */
  const markOpen = (target) => {
    if (ts.isIdentifier(target)) Object.assign(nameOf(target), { isOpen: true, isProps: false });
    else if (ts.isPropertyAccessExpression(target) || ts.isElementAccessExpression(target)) markOpen(target.expression);
    else ts.forEachChild(target, markOpen);
  };
  /** Whether a name taken out of an object, `className` in `{ className, ...rest }`, is taken out of a component's props. */
  const isFromProps = (binding) => {
    const from = binding.parent.parent;
    return ts.isParameter(from) ? isComponent(from.parent) : names.get(from.initializer?.text)?.isProps === true;
  };

  const visit = (node) => {
    // A name in a type, such as a callback's parameter, holds nothing.
    if (ts.isTypeNode(node) || ts.isInterfaceDeclaration(node)) return;
    const hasName = node.name && ts.isIdentifier(node.name);
    if (hasName && (ts.isParameter(node) || ts.isBindingElement(node))) {
      const name = nameOf(node.name);
      const isProps = ts.isParameter(node) ? isComponent(node.parent) : node.dotDotDotToken !== undefined && isFromProps(node);
      const isClassProp = ts.isParameter(node)
        ? isReadAtCalls(node)
        : CLASS_NAME.test((node.propertyName ?? node.name).text) && isFromProps(node);
      if (node.initializer) name.values.push(unwrap(node.initializer));
      if (isClassProp) name.isClassProp = true;
      else name.isOpen = true;
      name.isProps = isProps && name.isProps !== false;
    } else if (hasName && ts.isVariableDeclaration(node)) {
      const name = nameOf(node.name);
      if (node.initializer) name.values.push(unwrap(node.initializer));
    } else if (hasName && ts.isFunctionDeclaration(node)) nameOf(node.name).values.push(node);
    else if (hasName && (ts.isImportSpecifier(node) || ts.isImportClause(node) || ts.isNamespaceImport(node))) markOpen(node.name);
    else if (ts.isForOfStatement(node) || ts.isForInStatement(node)) markOpen(node.initializer);
    else if (isAssignment(node)) {
      const isPlain = node.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isIdentifier(node.left);
      if (isPlain) nameOf(node.left).values.push(unwrap(node.right));
      else markOpen(node.left);
    } else if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const { expression: holder, name: method } = node.expression;
      if (ADDS_ITEM.test(method.text)) markOpen(holder);
      else if (node.expression.getText() === "Object.assign") node.arguments.slice(0, 1).forEach(markOpen);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return names;
}

/** `a = b`, `a += b` and the like. */
export const isAssignment = (node) =>
  ts.isBinaryExpression(node) &&
  node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && node.operatorToken.kind <= ts.SyntaxKind.LastAssignment;

/** Whether a function is a component, by its name. Its props are read where they are passed. */
function isComponent(fn) {
  const isMemo = (node) => ts.isCallExpression(node) && /\b(memo|forwardRef)$/.test(node.expression.getText());
  let holder = fn.parent;
  while (isWrapper(holder) || isMemo(holder)) holder = holder.parent;
  return /^[A-Z]/.test((fn.name ?? holder.name)?.text ?? "");
}

/** What a member is called: `className` in `el.className` and in `el["className"]`. */
export function memberName(node) {
  if (ts.isPropertyAccessExpression(node)) return node.name.text;
  return ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression) ? node.argumentExpression.text : "";
}

/**
 * Whether a parameter named className gets only what this file's calls pass, which
 * are read there. A callback is called by something else, an export from elsewhere.
 */
function isReadAtCalls(parameter) {
  if (!CLASS_NAME.test(parameter.name.text)) return false;
  const fn = parameter.parent;
  const held = ts.isFunctionDeclaration(fn) ? fn : fn.parent;
  if (held !== fn && !ts.isVariableDeclaration(held)) return false;
  if (ts.getCombinedModifierFlags(held) & ts.ModifierFlags.Export) return false;
  return held.name !== undefined && ts.isIdentifier(held.name) && isOnlyCalled(held.name);
}

/** Whether a file only calls a function, and never hands it on: `list.map(row)`, `const r = row`, `export { row }`. */
function isOnlyCalled(name) {
  const isHandedOn = (node) => {
    if (!ts.isIdentifier(node) || node.text !== name.text) return ts.forEachChild(node, isHandedOn) ?? false;
    const isCallee = ts.isCallExpression(node.parent) && node.parent.expression === node;
    return !isCallee && !isLabel(node);
  };
  return !isHandedOn(name.getSourceFile());
}

/** Whether an identifier is a declaration, a key, an attribute or an HTML tag, not a use of the value it names. */
function isLabel(id) {
  const { parent } = id;
  if (ts.isExportSpecifier(parent) || ts.isShorthandPropertyAssignment(parent)) return false;
  return parent.name === id || parent.propertyName === id || (parent.tagName === id && /^[a-z]/.test(id.text));
}

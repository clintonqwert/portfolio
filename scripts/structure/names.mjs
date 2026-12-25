/**
 * What each name in a file can hold, for the class rule in ./classes.mjs: the
 * values the file sets it to, and whether anything else can set it too.
 */
import ts from "typescript";

/** An attribute or prop that carries classes. */
export const CLASS_NAME = /^class$|[cC]lassName$/;

/** The value itself, out of its parentheses and type assertions. */
export function unwrap(node) {
  let inner = node;
  while (
    ts.isParenthesizedExpression(inner) || ts.isAsExpression(inner) ||
    ts.isSatisfiesExpression(inner) || ts.isNonNullExpression(inner)
  ) inner = inner.expression;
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
 * @property {boolean} isProps It is a function's parameter, or the rest of one.
 */

/**
 * Every name in a file. Looked up file-wide, not by scope, so two uses of one
 * name are read together: that can fail a class too many, never pass one unread.
 * @returns {Map<string, Name>}
 */
export function readNames(file) {
  const names = new Map();
  const nameOf = (id) => {
    if (!names.has(id.text)) names.set(id.text, { values: [], isOpen: false, isClassProp: false, isProps: false });
    return names.get(id.text);
  };
  /** The name an import, an assignment or a call sets: `MAP` in `MAP.small = …`. */
  const markOpen = (target) => {
    if (ts.isIdentifier(target)) nameOf(target).isOpen = true;
    else if (ts.isPropertyAccessExpression(target)) markOpen(target.expression);
    else ts.forEachChild(target, markOpen);
  };
  /** Whether a name taken out of an object, `{ className: outer }`, is a className prop. */
  const isFromProps = (binding) => {
    if (!ts.isObjectBindingPattern(binding.parent) || !CLASS_NAME.test((binding.propertyName ?? binding.name).text)) return false;
    let from = binding.parent.parent;
    while (ts.isBindingElement(from)) from = from.parent.parent;
    return ts.isParameter(from) || names.get(from.initializer?.text)?.isProps === true;
  };

  const visit = (node) => {
    // A name in a type, such as a callback's parameter, holds nothing.
    if (ts.isTypeNode(node) || ts.isInterfaceDeclaration(node)) return;
    const hasName = node.name && ts.isIdentifier(node.name);
    if (hasName && (ts.isParameter(node) || ts.isBindingElement(node))) {
      const name = nameOf(node.name);
      const isClassProp = ts.isParameter(node) ? isReadAtCalls(node) : isFromProps(node);
      if (node.initializer) name.values.push(unwrap(node.initializer));
      if (isClassProp) name.isClassProp = true;
      else name.isOpen = true;
      if (ts.isParameter(node) || node.dotDotDotToken) name.isProps = true;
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

/**
 * Whether a parameter named className gets only what this file's calls pass, which
 * are read there. A callback is called by something else, an export from elsewhere.
 */
function isReadAtCalls(parameter) {
  if (!CLASS_NAME.test(parameter.name.text)) return false;
  const fn = parameter.parent;
  const held = ts.isFunctionDeclaration(fn) ? fn : fn.parent;
  return (held === fn || ts.isVariableDeclaration(held)) && !(ts.getCombinedModifierFlags(held) & ts.ModifierFlags.Export);
}

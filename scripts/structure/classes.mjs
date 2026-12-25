/**
 * The class rule of check-structure: a class in markup is defined in a
 * stylesheet, or it is a utility that places the element inside its parent
 * (ProjectOS 02-Architecture/styling.md, "Utilities that stay"). Anything else
 * about how a component looks goes in its CSS file.
 *
 * It reads the syntax tree, not the text, so only what reaches an element counts
 * as a class: "hidden" in `type="hidden"` or in a sentence doesn't. A class held
 * in a constant, a map or a function of the same file is followed there. A value
 * it can't follow fails, because it would hide what it holds: an import, a prop,
 * or a name changed later by more than a plain `=`. The one value let through is
 * a className that is read where it is passed: a component's prop, renamed or not,
 * or a parameter of that name in a function this file only calls. A helper that
 * takes an object of props has to be a component.
 *
 * What it can't see:
 * - whether a prop's value has a rule, since `note--${variant}` only needs some
 *   class starting `note--`;
 * - a map, a list or an element's classList changed through a second name for it;
 * - classes in a string of HTML, such as dangerouslySetInnerHTML takes, or in an
 *   imported object spread into JSX;
 * - imported data given to a component outside JSX: `CARDS.map(Card)`, `Card(CARD)`;
 * - a method called by its key: `el.classList["add"]("note")`.
 */
import ts from "typescript";

import { CLASS_NAME, isAssignment, memberName, readNames, unwrap } from "./names.mjs";

/**
 * Utilities that place an element inside its parent, at a breakpoint if need be:
 * margin, grid or flex position, order, and the offsets that pin a control to a
 * corner of the media it sits over. A state can't lead: `hover:mt-2` is a look.
 */
const PLACEMENT =
  /^(?:(?:sm|md|lg|xl|2xl|short|snug|tabland):)*-?(?:m[trblxy]?-[\w./-]+|(?:top|right|bottom|left)-[\w./-]+|inset(?:-[xy])?-(?!shadow|ring)[\w./-]+|z-[\w-]+|absolute|self-[a-z]+|justify-self-[a-z]+|place-self-[a-z]+|col-[\w-]+|row-[\w-]+|order-[\w-]+|shrink(?:-\d+)?|grow(?:-\d+)?|basis-[\w./-]+)$/;

/** Where a value that isn't known here sits inside a class: `note--${variant}`. */
const HOLE = "${}";

/** Every class the given stylesheets define. */
export function definedClasses(sources) {
  const names = new Set();
  for (const source of sources) {
    const code = source.replace(/\/\*[\s\S]*?\*\//g, " ");
    for (const [, name] of code.matchAll(/\.(-?[_a-zA-Z][\w-]*)(?=[^;{}]*[{,])/g)) names.add(name);
  }
  return names;
}

/** Whether a class in markup is one the standard allows. */
function isAllowedClass(name, defined) {
  if (name.includes(HOLE)) {
    // A modifier's value, never the front of a utility: `text-${c}-500`.
    const [stem, after] = name.split(HOLE);
    return !after && /--|__/.test(stem) && [...defined].some((d) => d.startsWith(stem));
  }
  return defined.has(name) || PLACEMENT.test(name);
}

/** Each value a function can return, leaving out the functions inside it. */
function returnedValues(fn) {
  if (fn.body && !ts.isBlock(fn.body)) return [fn.body];
  const values = [];
  const visit = (node) => {
    if (ts.isReturnStatement(node) && node.expression) values.push(node.expression);
    else if (!ts.isFunctionLike(node)) ts.forEachChild(node, visit);
  };
  if (fn.body) ts.forEachChild(fn.body, visit);
  return values;
}

/** Follows class values through one file, noting each class and each value it can't follow. */
class ClassReader {
  /** @type {{ name: string, node: ts.Node }[]} */
  classes = [];
  /** @type {ts.Node[]} */
  unread = [];
  #following = new Set();

  constructor(file) {
    this.names = readNames(file);
  }

  /** Read one value that ends up as a class. */
  read(value) {
    const node = unwrap(value);
    if (ts.isStringLiteralLike(node)) this.#add(node.text, node);
    else if (ts.isTemplateExpression(node)) this.#readTemplate(node);
    else if (ts.isConditionalExpression(node)) this.#readAll([node.whenTrue, node.whenFalse]);
    else if (ts.isBinaryExpression(node)) this.#readBinary(node);
    else if (ts.isArrayLiteralExpression(node)) this.#readAll(node.elements);
    else if (ts.isCallExpression(node)) this.#readCall(node);
    else if (ts.isIdentifier(node)) this.#readName(node);
    else if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) this.#readMember(node);
    else if (!isEmptyValue(node)) this.unread.push(node);
  }

  #readAll(values) {
    for (const value of values) this.read(value);
  }

  #add(text, node) {
    for (const name of text.split(/\s+/).filter(Boolean)) this.classes.push({ name, node });
  }

  #readBinary(node) {
    const kind = node.operatorToken.kind;
    if (kind === ts.SyntaxKind.AmpersandAmpersandToken) this.read(node.right);
    else if (kind === ts.SyntaxKind.BarBarToken || kind === ts.SyntaxKind.QuestionQuestionToken) this.#readAll([node.left, node.right]);
    else this.unread.push(node);
  }

  /** A `${...}` standing alone is a class of its own. Joined to a name, it is part of one. */
  #readTemplate(node) {
    let texts = [node.head.text];
    for (const { expression, literal } of node.templateSpans) {
      const isWhole = /(^|\s)$/.test(texts[0]) && /^(\s|$)/.test(literal.text);
      if (isWhole) this.read(expression);
      const values = isWhole ? [" "] : (this.#knownTexts(expression) ?? [HOLE]);
      texts = texts.flatMap((text) => values.map((v) => text + v + literal.text));
    }
    for (const text of new Set(texts)) this.#add(text, node);
  }

  /** The strings a value can be, when all of them are written in this file; null if not. */
  #knownTexts(value) {
    const node = unwrap(value);
    if (ts.isStringLiteralLike(node)) return [node.text];
    if (!ts.isConditionalExpression(node)) return null;
    const [yes, no] = [this.#knownTexts(node.whenTrue), this.#knownTexts(node.whenFalse)];
    return yes && no ? [...yes, ...no] : null;
  }

  /** clsx's object form: the keys are the classes. */
  #readKeys(node) {
    for (const { name } of node.properties) {
      if (name && !ts.isComputedPropertyName(name)) this.#add(name.text, name);
      else this.unread.push(node);
    }
  }

  #readCall(node) {
    const callee = node.expression;
    if (isJoiner(node)) {
      for (const arg of node.arguments) {
        if (ts.isObjectLiteralExpression(arg)) this.#readKeys(arg);
        else this.read(arg);
      }
    } else if (ts.isPropertyAccessExpression(callee) && /^(filter|join)$/.test(callee.name.text)) this.read(callee.expression);
    else if (ts.isIdentifier(callee)) this.#follow(callee, (fn) => ts.isFunctionLike(fn) && this.#readAll(returnedValues(fn)));
    else this.unread.push(node);
  }

  /** What a call passes to a parameter named className of a function in this file. */
  readArguments(call) {
    if (!ts.isIdentifier(call.expression)) return;
    for (const fn of this.names.get(call.expression.text)?.values.filter(ts.isFunctionLike) ?? []) {
      fn.parameters.forEach(({ name }, i) => {
        const value = call.arguments.slice(0, i + 1).find(ts.isSpreadElement) ?? call.arguments[i];
        if (value && ts.isIdentifier(name) && CLASS_NAME.test(name.text)) this.read(value);
      });
    }
  }

  #readName(node) {
    if (node.text !== "undefined") this.#follow(node, (value) => this.read(value));
  }

  /** `LOOK[size]` or `LOOK.small`: every value the map holds. */
  #readMember(node) {
    if (!ts.isIdentifier(node.expression)) return this.unread.push(node);
    const member = ts.isPropertyAccessExpression(node) ? node.name.text : "";
    const holder = this.names.get(node.expression.text);
    if (holder?.isProps && holder.values.length === 0 && CLASS_NAME.test(member)) return;
    // next/font's class for a font's CSS variable.
    if (member === "variable" && holder?.values.every(ts.isCallExpression)) return;
    this.#follow(node.expression, (map) => {
      if (!ts.isObjectLiteralExpression(map)) return false;
      this.#readAll(map.properties.map((p) => p.initializer ?? p));
    });
  }

  /** Read what a name in this file is set to. `readValue` returns false for a value of the wrong kind. */
  #follow(id, readValue) {
    const name = this.names.get(id.text);
    if (!name || name.isOpen || (name.values.length === 0 && !name.isClassProp)) this.unread.push(id);
    if (!name || this.#following.has(id.text)) return;
    this.#following.add(id.text);
    for (const value of name.values) if (readValue(value) === false) this.unread.push(id);
    this.#following.delete(id.text);
  }
}

/** `cn(...)` or `clsx(...)`, which join classes. */
const isJoiner = (node) => ts.isIdentifier(node.expression) && /^(cn|clsx)$/.test(node.expression.text);

/** false, null and numbers name no class. */
const isEmptyValue = (node) =>
  [ts.SyntaxKind.FalseKeyword, ts.SyntaxKind.TrueKeyword, ts.SyntaxKind.NullKeyword, ts.SyntaxKind.NumericLiteral].includes(node.kind);

/** The values a call hands to an element as classes. */
function calledValues(node) {
  if (isJoiner(node)) return [node];
  if (!ts.isPropertyAccessExpression(node.expression)) return [];
  const { expression: holder, name: method } = node.expression;
  const [first, second] = node.arguments;
  if (method.text === "setAttribute") return first?.text === "class" && second ? [second] : [];
  if (memberName(holder) !== "classList" && holder.text !== "classList") return [];
  // toggle's second argument is a condition.
  if (method.text === "toggle") return node.arguments.slice(0, 1);
  return /^(add|remove|replace)$/.test(method.text) ? [...node.arguments] : [];
}

/** Whether an assignment to this sets classes: `el.className`, `el.classList` or `el.classList.value`. */
function isClassMember(target) {
  const name = memberName(target);
  return CLASS_NAME.test(name) || name === "classList" || (name === "value" && memberName(target.expression) === "classList");
}

/** The values a node hands to an element as classes. */
function classValues(node) {
  if (ts.isCallExpression(node)) return calledValues(node);
  if (isAssignment(node)) return isClassMember(node.left) ? [node.right] : [];
  if (ts.isShorthandPropertyAssignment(node)) return CLASS_NAME.test(node.name.text) ? [node.name] : [];
  const isHolder = ts.isJsxAttribute(node) || ts.isPropertyAssignment(node) || ts.isBindingElement(node);
  if (!isHolder || !node.initializer || !CLASS_NAME.test((node.propertyName ?? node.name).text)) return [];
  const value = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
  return value ? [value] : [];
}

/** What breaks the class rule in one file of markup, each with its line. */
export function classProblems(path, source, defined) {
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  const reader = new ClassReader(file);
  const visit = (node) => {
    for (const value of classValues(node)) reader.read(value);
    if (ts.isCallExpression(node)) reader.readArguments(node);
    ts.forEachChild(node, visit);
  };
  visit(file);

  const at = (node) => `${path}:${file.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
  const cure = "write its classes out, or rename it if this file uses that name, or its function's, for something else too";
  const why = reader.unread.map((node) => `${at(node)}: the class ${node.getText()} can't be read; ${cure}`);
  for (const { name, node } of reader.classes) {
    if (!isAllowedClass(name, defined)) why.push(`${at(node)}: class "${name}" is neither in a stylesheet nor a placement utility`);
  }
  return [...new Set(why)];
}

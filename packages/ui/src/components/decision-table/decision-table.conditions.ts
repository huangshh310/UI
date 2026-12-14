/**
 * DecisionTable 的 DMN 一元测试解析：通配与缺失、数字比较、开闭区间、
 * 逗号列表、字符串、布尔与 not(...)。全部为纯函数，不做动态执行。
 */
import type { DecisionValue } from "./decision-table.types.js";

export type Truth = "true" | "false" | "unknown";
export type CompareOp = "eq" | "ne" | "gt" | "gte" | "lt" | "lte";
export type LeafMatcher =
  | { type: "string"; value: string }
  | { type: "boolean"; value: boolean }
  | { type: "compare"; op: CompareOp; value: number }
  | {
      type: "range";
      min: number;
      max: number;
      lowerInclusive: boolean;
      upperInclusive: boolean;
    };
export type Matcher =
  | { type: "any" }
  | { type: "invalid" }
  | { type: "or"; items: Matcher[] }
  | { type: "not"; item: Matcher }
  | LeafMatcher;

const MAX_CONDITION_LENGTH = 512;
const ANY_TOKENS: Record<string, true> = { "-": true, "–": true, "—": true, "*": true };
const NUMBER_PATTERN = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;
const RANGE_PATTERN =
  /^([[(])\s*([+-]?(?:\d+\.?\d*|\.\d+))\s*\.\.\s*([+-]?(?:\d+\.?\d*|\.\d+))\s*([\])])$/;
const COMPARE_PATTERN = /^(<=|>=|!=|<>|==|=|<|>|≤|≥|≠)\s*([+-]?(?:\d+\.?\d*|\.\d+))$/;
const NOT_PATTERN = /^not\s*\(([\s\S]*)\)$/i;
const COMPARE_OPERATORS: Record<string, CompareOp> = {
  "<": "lt",
  "<=": "lte",
  "≤": "lte",
  ">": "gt",
  ">=": "gte",
  "≥": "gte",
  "=": "eq",
  "==": "eq",
  "!=": "ne",
  "<>": "ne",
  "≠": "ne",
};
const PRETTY_OPERATORS: Record<string, string> = {
  "<=": "≤",
  "≤": "≤",
  ">=": "≥",
  "≥": "≥",
  "!=": "≠",
  "<>": "≠",
  "≠": "≠",
  "==": "=",
  "=": "=",
};
const COMPARE_FUNCTIONS: Record<CompareOp, (left: number, right: number) => boolean> = {
  eq: (left, right) => left === right,
  ne: (left, right) => left !== right,
  gt: (left, right) => left > right,
  gte: (left, right) => left >= right,
  lt: (left, right) => left < right,
  lte: (left, right) => left <= right,
};

export function parseNumber(text: string): number | null {
  if (!NUMBER_PATTERN.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

function bracketDelta(char: string): number {
  if (char === "(" || char === "[") return 1;
  if (char === ")" || char === "]") return -1;
  return 0;
}

function isAnyText(text: string): boolean {
  return text.length === 0 || Object.hasOwn(ANY_TOKENS, text);
}

function skipQuoted(text: string, start: number): number {
  const quote = text[start];
  let index = start + 1;
  while (index < text.length) {
    const char = text[index]!;
    if (char === "\\") {
      index += 2;
      continue;
    }
    if (char === quote) return index + 1;
    index += 1;
  }
  return -1;
}

/** 按顶层逗号切分，忽略引号、括号与转义字符内部的逗号；语法不平衡时返回 null。 */
function splitTopLevel(text: string): string[] | null {
  const parts: string[] = [];
  let start = 0;
  let depth = 0;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]!;
    if (char === '"' || char === "'") {
      const end = skipQuoted(text, index);
      if (end < 0) return null;
      index = end - 1;
      continue;
    }
    if (char === "," && depth === 0) {
      parts.push(text.slice(start, index).trim());
      start = index + 1;
      continue;
    }
    depth += bracketDelta(char);
    if (depth < 0) return null;
  }
  if (depth !== 0) return null;
  parts.push(text.slice(start).trim());
  return parts;
}

function parseQuoted(text: string): Matcher | null {
  const quote = text[0];
  if (quote !== '"' && quote !== "'") return null;
  if (text.length < 2 || text.at(-1) !== quote) return { type: "invalid" };
  let value = "";
  for (let index = 1; index < text.length - 1; index += 1) {
    const char = text[index]!;
    if (char === "\\") {
      index += 1;
      if (index >= text.length - 1) return { type: "invalid" };
      value += text[index]!;
    } else if (char === quote) {
      return { type: "invalid" };
    } else {
      value += char;
    }
  }
  return { type: "string", value };
}

function matchRange(text: string): Matcher | null {
  const match = RANGE_PATTERN.exec(text);
  if (!match) return null;
  const min = parseNumber(match[2]!);
  const max = parseNumber(match[3]!);
  if (min === null || max === null || min > max) return { type: "invalid" };
  return {
    type: "range",
    min,
    max,
    lowerInclusive: match[1] === "[",
    upperInclusive: match[4] === "]",
  };
}

function matchCompare(text: string): Matcher | null {
  const match = COMPARE_PATTERN.exec(text);
  if (!match) return null;
  const op = COMPARE_OPERATORS[match[1]!];
  const value = parseNumber(match[2]!);
  if (!op || value === null) return { type: "invalid" };
  return { type: "compare", op, value };
}

function isBareString(text: string): boolean {
  if (text.length === 0 || text.length > 120) return false;
  return !/[()[\]{}<>=!,]/.test(text);
}

function parseAtom(text: string): Matcher {
  const range = matchRange(text);
  if (range) return range;
  const compare = matchCompare(text);
  if (compare) return compare;
  if (/^true$/i.test(text)) return { type: "boolean", value: true };
  if (/^false$/i.test(text)) return { type: "boolean", value: false };
  const quoted = parseQuoted(text);
  if (quoted) return quoted;
  const number = parseNumber(text);
  if (number !== null) return { type: "compare", op: "eq", value: number };
  if (isAnyText(text) || text.toLowerCase() === "any") return { type: "any" };
  if (isBareString(text)) return { type: "string", value: text };
  return { type: "invalid" };
}

function parseItem(text: string, depth: number): Matcher {
  const trimmed = text.trim();
  if (trimmed.length === 0) return { type: "invalid" };
  const negated = NOT_PATTERN.exec(trimmed);
  if (!negated) return parseAtom(trimmed);
  const inner = negated[1]!.trim();
  if (inner.length === 0) return { type: "invalid" };
  return { type: "not", item: parseCondition(inner, depth + 1) };
}

function isInvalidMatcher(item: Matcher): boolean {
  return item.type === "invalid";
}

export function parseCondition(raw: string | undefined, depth = 0): Matcher {
  if (raw === undefined) return { type: "any" };
  const text = String(raw).trim();
  if (isAnyText(text)) return { type: "any" };
  if (depth > 3 || text.length > MAX_CONDITION_LENGTH) return { type: "invalid" };
  const parts = splitTopLevel(text);
  if (parts === null) return { type: "invalid" };
  if (parts.length === 1) return parseItem(text, depth);
  const items = parts.map((part) => parseItem(part, depth + 1));
  return items.some(isInvalidMatcher) ? { type: "invalid" } : { type: "or", items };
}

export function stringChips(node: Matcher): string[] | null {
  if (node.type === "string") return [node.value];
  if (node.type !== "or") return null;
  const values: string[] = [];
  for (const item of node.items) {
    if (item.type !== "string") return null;
    values.push(item.value);
  }
  return values.length > 0 ? values : null;
}

function negateTruth(value: Truth): Truth {
  if (value === "unknown") return "unknown";
  return value === "true" ? "false" : "true";
}

function evaluateOr(items: Matcher[], value: DecisionValue): Truth {
  let unknown = false;
  for (const item of items) {
    const result = evaluateMatcher(item, value);
    if (result === "true") return "true";
    if (result === "unknown") unknown = true;
  }
  return unknown ? "unknown" : "false";
}

function evaluateString(expected: string, value: DecisionValue): Truth {
  if (typeof value === "object" || value === null || value === undefined) return "unknown";
  return String(value) === expected ? "true" : "false";
}

function evaluateBoolean(expected: boolean, value: DecisionValue): Truth {
  if (typeof value === "boolean") return value === expected ? "true" : "false";
  if (typeof value !== "string") return "unknown";
  const normalized = value.trim().toLowerCase();
  if (normalized !== "true" && normalized !== "false") return "unknown";
  return (normalized === "true") === expected ? "true" : "false";
}

function toNumber(value: DecisionValue): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string") return null;
  return parseNumber(value.trim());
}

function evaluateNumeric(
  node: Extract<LeafMatcher, { type: "compare" | "range" }>,
  numeric: number,
): Truth {
  if (node.type === "compare") {
    return COMPARE_FUNCTIONS[node.op](numeric, node.value) ? "true" : "false";
  }
  const lower = node.lowerInclusive ? numeric >= node.min : numeric > node.min;
  const upper = node.upperInclusive ? numeric <= node.max : numeric < node.max;
  return lower && upper ? "true" : "false";
}

function evaluateLeaf(node: LeafMatcher, value: DecisionValue): Truth {
  if (node.type === "string") return evaluateString(node.value, value);
  if (node.type === "boolean") return evaluateBoolean(node.value, value);
  if (value === null || value === undefined) return "unknown";
  const numeric = toNumber(value);
  return numeric === null ? "unknown" : evaluateNumeric(node, numeric);
}

export function evaluateMatcher(node: Matcher, value: DecisionValue): Truth {
  if (node.type === "any") return "true";
  if (node.type === "invalid") return "unknown";
  if (node.type === "not") return negateTruth(evaluateMatcher(node.item, value));
  if (node.type === "or") return evaluateOr(node.items, value);
  return evaluateLeaf(node, value);
}

/** 把用户书写的比较符号规范化为界面展示形式。 */
export function prettifyCondition(raw: string): string {
  const text = raw.trim().replace(/\s+/g, " ");
  const match = /^(<=|>=|!=|<>|==|=|<|>|≤|≥|≠)\s*(.+)$/.exec(text);
  if (!match) return text;
  const operator = PRETTY_OPERATORS[match[1]!] ?? match[1]!;
  return `${operator} ${match[2]!.trim()}`;
}

/**
 * CodeBlock 线性扫描轻量语法分词器（零第三方高亮库、防 ReDoS）。
 */

export type CodeTokenKind = "plain" | "keyword" | "string" | "comment" | "number";

export interface CodeToken {
  kind: CodeTokenKind;
  text: string;
}

const KEYWORDS = new Set([
  "import",
  "export",
  "from",
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "type",
  "interface",
  "async",
  "await",
  "true",
  "false",
  "null",
  "default",
  "pnpm",
  "npx",
]);

const MAX_TOKENIZE_LENGTH = 2000;

const isIdentStart = (ch: string) =>
  (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_" || ch === "$";

const isIdentChar = (ch: string) => isIdentStart(ch) || (ch >= "0" && ch <= "9") || ch === "-";

const isDigit = (ch: string) => ch >= "0" && ch <= "9";

const isCommentStart = (line: string, i: number) => {
  const ch = line[i] ?? "";
  return (ch === "/" && line[i + 1] === "/") || (ch === "#" && (i === 0 || line[i - 1] === " "));
};

const readQuoted = (line: string, start: number, quote: string): number => {
  let i = start + 1;
  while (i < line.length) {
    if (line[i] === "\\" && i + 1 < line.length) {
      i += 2;
      continue;
    }
    if (line[i] === quote) return i + 1;
    i += 1;
  }
  return line.length;
};

const readWhile = (line: string, start: number, test: (ch: string) => boolean): number => {
  let i = start + 1;
  while (i < line.length && test(line[i] ?? "")) i += 1;
  return i;
};

const readNextToken = (line: string, i: number): { kind: CodeTokenKind; end: number } => {
  const ch = line[i] ?? "";
  if (isCommentStart(line, i)) return { kind: "comment", end: line.length };
  if (ch === '"' || ch === "'" || ch === "`")
    return { kind: "string", end: readQuoted(line, i, ch) };
  if (isIdentStart(ch)) {
    const end = readWhile(line, i, isIdentChar);
    return { kind: KEYWORDS.has(line.slice(i, end)) ? "keyword" : "plain", end };
  }
  if (isDigit(ch))
    return { kind: "number", end: readWhile(line, i, (c) => isDigit(c) || c === ".") };
  return { kind: "plain", end: i + 1 };
};

const pushToken = (tokens: CodeToken[], kind: CodeTokenKind, text: string) => {
  const prev = tokens[tokens.length - 1];
  if (prev && prev.kind === kind) prev.text += text;
  else tokens.push({ kind, text });
};

/** 对单行代码进行 O(n) 线性分词，超长行安全回退为纯文本 */
export const tokenizeCodeLine = (line: string): CodeToken[] => {
  if (line.length === 0) return [{ kind: "plain", text: " " }];
  if (line.length > MAX_TOKENIZE_LENGTH) return [{ kind: "plain", text: line }];

  const tokens: CodeToken[] = [];
  let i = 0;
  while (i < line.length) {
    const { kind, end } = readNextToken(line, i);
    pushToken(tokens, kind, line.slice(i, end));
    i = end;
  }
  return tokens;
};

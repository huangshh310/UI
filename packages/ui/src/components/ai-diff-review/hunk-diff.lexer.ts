/**
 * 轻量词法级行内差异高亮与极简语法着色，零第三方高亮库依赖。
 */

export interface CodeSpan {
  text: string;
  changed: boolean;
  tone: "keyword" | "literal" | "punct" | "plain";
}

const KEYWORDS = new Set([
  "export",
  "import",
  "from",
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "for",
  "while",
  "async",
  "await",
  "new",
  "try",
  "catch",
  "throw",
  "type",
  "interface",
  "def",
  "class",
  "true",
  "false",
  "null",
  "undefined",
]);

/** 按词法单元切分代码行（空白、标识符、数字、字符串、标点） */
function tokenizeLine(text: string): string[] {
  const matches = text.match(
    /\s+|'[^']*'|"[^"]*"|`[^`]*`|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$]*|[^\s\w]+/g,
  );
  return matches ?? (text ? [text] : []);
}

function classifyToken(token: string): CodeSpan["tone"] {
  if (KEYWORDS.has(token)) return "keyword";
  if (/^(?:'|"|`|\d)/.test(token)) return "literal";
  if (/^[{}()[\],.;:]+$/.test(token)) return "punct";
  return "plain";
}

/** 计算单行删/增配对中真正发生变更的词法范围（公共前后缀剥离） */
export function diffLineTokens(
  oldText: string,
  newText: string,
): { delSpans: CodeSpan[]; addSpans: CodeSpan[] } {
  const a = tokenizeLine(oldText);
  const b = tokenizeLine(newText);

  let prefix = 0;
  while (prefix < a.length && prefix < b.length && a[prefix] === b[prefix]) {
    prefix += 1;
  }

  let suffix = 0;
  while (
    suffix < a.length - prefix &&
    suffix < b.length - prefix &&
    a[a.length - 1 - suffix] === b[b.length - 1 - suffix]
  ) {
    suffix += 1;
  }

  const delSpans = a.map((text, idx) => ({
    text,
    changed: idx >= prefix && idx < a.length - suffix && text.trim().length > 0,
    tone: classifyToken(text),
  }));
  const addSpans = b.map((text, idx) => ({
    text,
    changed: idx >= prefix && idx < b.length - suffix && text.trim().length > 0,
    tone: classifyToken(text),
  }));
  return { delSpans, addSpans };
}

export function highlightPlainLine(text: string): CodeSpan[] {
  return tokenizeLine(text).map((token) => ({
    text: token,
    changed: false,
    tone: classifyToken(token),
  }));
}

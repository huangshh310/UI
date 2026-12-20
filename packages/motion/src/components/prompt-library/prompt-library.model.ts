import type { PromptCategoryTone, PromptTemplate } from "./prompt-library.types.js";

export type PromptTokenPart =
  { kind: "text"; text: string } | { kind: "var"; name: string; index: number };

export const CATEGORY_TONE_VAR: Record<PromptCategoryTone, string> = {
  blue: "var(--ui-trail)",
  violet: "var(--ui-context-file)",
  amber: "var(--ui-context-tools)",
  green: "var(--ui-context-summary)",
  gray: "var(--ui-muted-foreground)",
};

const MAX_BODY_LEN = 8000;

/** 线性扫描解析 `{varName}` 占位符，避免正则回溯风险。 */
export function parsePromptBody(body: string): PromptTokenPart[] {
  const safe = body.slice(0, MAX_BODY_LEN);
  const parts: PromptTokenPart[] = [];
  let cursor = 0;
  let varIndex = 0;

  while (cursor < safe.length) {
    const open = safe.indexOf("{", cursor);
    if (open < 0) {
      parts.push({ kind: "text", text: safe.slice(cursor) });
      break;
    }
    const close = safe.indexOf("}", open + 1);
    if (close < 0) {
      parts.push({ kind: "text", text: safe.slice(cursor) });
      break;
    }
    if (open > cursor) parts.push({ kind: "text", text: safe.slice(cursor, open) });
    const name = safe.slice(open + 1, close).trim();
    if (name.length > 0 && name.length <= 48 && !name.includes(" ")) {
      parts.push({ kind: "var", name, index: varIndex++ });
    } else {
      parts.push({ kind: "text", text: safe.slice(open, close + 1) });
    }
    cursor = close + 1;
  }
  return parts;
}

export function extractUniqueVariables(parts: readonly PromptTokenPart[]): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const part of parts) {
    if (part.kind === "var" && !seen.has(part.name)) {
      seen.add(part.name);
      list.push(part.name);
    }
  }
  return list;
}

function collectTemplateDefaults(tpl: PromptTemplate): Record<string, string> {
  const map: Record<string, string> = Object.create(null);
  if (!tpl.variables) return map;
  for (const [k, meta] of Object.entries(tpl.variables)) {
    if (meta.default) map[k] = meta.default;
  }
  return map;
}

export function buildDefaultVariableMap(
  templates: readonly PromptTemplate[],
): Record<string, Record<string, string>> {
  const result: Record<string, Record<string, string>> = Object.create(null);
  for (const tpl of templates) {
    result[tpl.id] = collectTemplateDefaults(tpl);
  }
  return result;
}

export function assemblePrompt(
  parts: readonly PromptTokenPart[],
  values: Record<string, string>,
): string {
  return parts
    .map((part) => {
      if (part.kind === "text") return part.text;
      const val = Object.hasOwn(values, part.name) ? values[part.name] : "";
      return val && val.trim().length > 0 ? val : `{${part.name}}`;
    })
    .join("");
}

export function estimateTokens(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return Math.max(1, Math.round(trimmed.length / 4));
}

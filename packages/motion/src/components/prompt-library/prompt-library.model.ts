import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  PromptCategoryTone,
  PromptLibraryLabels,
  PromptTemplate,
} from "./prompt-library.types.js";

export type PromptTokenPart =
  { kind: "text"; text: string } | { kind: "var"; name: string; index: number };

export const DEFAULT_PROMPT_LIBRARY_LABELS: PromptLibraryLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可用提示词模板",
  defaultTitle: "提示词",
  searchPlaceholder: "搜索模板…",
  searchAria: "搜索提示词模板",
  noMatches: "未找到匹配模板",
  preview: "预览",
  filledProgress: (filled, total) => `${filled} / ${total} 已填写`,
  tokenEstimate: (tokens) => `约 ${tokens} tokens`,
  copy: "复制",
  copied: "已复制",
  useAction: "使用提示词",
};

export interface PromptLibraryView {
  labels: PromptLibraryLabels;
  formatValue: (tokens: number) => string;
  reducedMotion: boolean;
}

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

export function collectTemplateDefaults(tpl: PromptTemplate): Record<string, string> {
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

export function formatTokenCount(tokens: number): string {
  return String(Math.max(0, Math.round(tokens)));
}

export function filterTemplates(
  templates: readonly PromptTemplate[],
  query: string,
): readonly PromptTemplate[] {
  const q = query.trim().toLowerCase();
  if (!q) return templates;
  return templates.filter(
    (t) => t.title.toLowerCase().includes(q) || (t.category?.toLowerCase().includes(q) ?? false),
  );
}

export function resolveTemplateValues(
  varStore: Record<string, Record<string, string>>,
  tpl?: PromptTemplate,
): Record<string, string> {
  if (!tpl) return Object.create(null) as Record<string, string>;
  const defaults = collectTemplateDefaults(tpl);
  const edited = Object.hasOwn(varStore, tpl.id) ? varStore[tpl.id] : undefined;
  return edited ? { ...defaults, ...edited } : defaults;
}

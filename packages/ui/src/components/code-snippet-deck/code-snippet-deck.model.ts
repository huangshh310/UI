/**
 * CodeSnippetDeck 的默认文案与参数值工具。
 */
import type { CodeSnippetDeckLabels, SnippetParameter } from "./code-snippet-deck.types.js";

export const DEFAULT_CODE_SNIPPET_DECK_LABELS: CodeSnippetDeckLabels = {
  copy: "复制代码",
  copied: "已复制",
  wrapToggle: "切换自动换行",
  parameters: "实时参数",
  reset: "重置",
  resetParameters: "重置参数",
  code: "代码",
};

/** 参数自身的默认值表 */
export const buildParameterDefaults = (parameters: readonly SnippetParameter[]) =>
  Object.fromEntries(parameters.map(({ name, defaultValue }) => [name, defaultValue]));

/** 当前值是否偏离参数默认值 */
export const isParameterModified = (
  parameters: readonly SnippetParameter[],
  values: Record<string, string>,
) => parameters.some(({ name, defaultValue }) => (values[name] ?? "") !== defaultValue);

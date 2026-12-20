/**
 * SourceMap 的默认文案与受控状态工具。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import { useState } from "react";
import type { SourceMapLabels } from "./source-map.types.js";

export const DEFAULT_SOURCE_MAP_LABELS: SourceMapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可溯源的文档",
  inputSource: "输入文档",
  inputCaption: "原文输入",
  modelName: "字段提取器",
  modelSubtitle: "结构化输出",
  prevDoc: "上一份文档",
  nextDoc: "下一份文档",
  play: "自动轮播",
  pause: "暂停轮播",
  pager: (index, total) => `${index} / ${total}`,
  matched: (matched, total) => `${matched}/${total} 来自原文`,
  fixed: "已纠错",
  fromSource: "来自原文",
  notInSource: "未在原文中",
};

/** 受控与非受控通用状态：value 不为 undefined 时以其为准（允许 null），变更始终回调 onChange */
export const useControllable = <T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined,
) => {
  const [inner, setInner] = useState(defaultValue);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value === undefined ? inner : value, set] as const;
};

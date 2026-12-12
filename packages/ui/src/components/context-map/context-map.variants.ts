/**
 * ContextMap 的内容类型 pastel 色块、图例与使用率状态样式。
 * 浅色主题用 Tailwind 默认调色板的 100/200 底色 + 700/800 文字，暗色主题用低透明度的同色系。
 */
import type { ContextMapKind } from "./context-map.types.js";

export const CONTEXT_MAP_KIND_META: Record<
  ContextMapKind,
  { label: string; tile: string; chip: string; dot: string }
> = {
  system: {
    label: "系统提示",
    tile: "bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-200",
    chip: "bg-violet-200 dark:bg-violet-400/40",
    dot: "bg-violet-500 dark:bg-violet-400",
  },
  tools: {
    label: "工具定义",
    tile: "bg-teal-100 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200",
    chip: "bg-teal-200 dark:bg-teal-400/40",
    dot: "bg-teal-500 dark:bg-teal-400",
  },
  memory: {
    label: "记忆",
    tile: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200",
    chip: "bg-amber-200 dark:bg-amber-400/40",
    dot: "bg-amber-500 dark:bg-amber-400",
  },
  file: {
    label: "文件",
    tile: "bg-pink-100 text-pink-800 dark:bg-pink-400/15 dark:text-pink-200",
    chip: "bg-pink-200 dark:bg-pink-400/40",
    dot: "bg-pink-500 dark:bg-pink-400",
  },
  chat: {
    label: "对话",
    tile: "bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200",
    chip: "bg-sky-200 dark:bg-sky-400/40",
    dot: "bg-sky-500 dark:bg-sky-400",
  },
  result: {
    label: "工具结果",
    tile: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200",
    chip: "bg-emerald-200 dark:bg-emerald-400/40",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },
  summary: {
    label: "摘要",
    tile: "bg-slate-200 text-slate-700 dark:bg-slate-400/20 dark:text-slate-200",
    chip: "bg-slate-300 dark:bg-slate-400/40",
    dot: "bg-slate-500 dark:bg-slate-400",
  },
};

export const CONTEXT_MAP_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card";

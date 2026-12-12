/**
 * 动词时态文案表：动词键 → 中英文的生命周期时态映射。
 *
 * 设计灵感来自 monocode（MIT License）的 activity.rs 与 t3code（MIT License）
 * 的 work-log presentation：进行时（Running/Editing）承载 running，
 * 过去时（Ran/Edited）承载 done；error 形态用于状态收尾（「运行失败 / Failed to run」）。
 * 另附汇总折叠用的名词表（commands/files/searches…），服务于复数计数句式。
 */
import type { ToolCallLocale, ToolCallVerb } from "./tool-call-line.types.js";

/** 一个动词在一种语言下的三种时态形态 */
interface VerbTense {
  /** running：现在进行时 */
  present: string;
  /** done：过去时 */
  past: string;
  /** error：失败收尾形态 */
  failed: string;
}

/** 汇总句中按动词计数时使用的名词（英文为单数形，复数自动加 s） */
type VerbNoun = Record<ToolCallLocale, string>;

/** 英文时态表 */
const EN_TENSES: Record<ToolCallVerb, VerbTense> = {
  run: { present: "Running", past: "Ran", failed: "Failed to run" },
  search: { present: "Searching", past: "Searched", failed: "Failed to search" },
  read: { present: "Reading", past: "Read", failed: "Failed to read" },
  write: { present: "Writing", past: "Wrote", failed: "Failed to write" },
  edit: { present: "Editing", past: "Edited", failed: "Failed to edit" },
  think: { present: "Thinking", past: "Thought", failed: "Failed to think" },
  other: { present: "Using", past: "Used", failed: "Failed to use" },
};

/** 中文时态表：「正在 X」承载 running，「已 X」承载 done，「X 失败」承载 error */
const ZH_TENSES: Record<ToolCallVerb, VerbTense> = {
  run: { present: "正在运行", past: "已运行", failed: "运行失败" },
  search: { present: "正在搜索", past: "已搜索", failed: "搜索失败" },
  read: { present: "正在阅读", past: "已阅读", failed: "阅读失败" },
  write: { present: "正在写入", past: "已写入", failed: "写入失败" },
  edit: { present: "正在编辑", past: "已编辑", failed: "编辑失败" },
  think: { present: "正在思考", past: "已思考", failed: "思考失败" },
  other: { present: "正在使用", past: "已使用", failed: "使用失败" },
};

/** 汇总计数用的名词表：英文复数按规则加 s（search→searches 单测覆盖的句式不依赖不规则变形） */
export const TOOL_VERB_NOUNS: Record<ToolCallVerb, VerbNoun> = {
  run: { en: "command", zh: "条命令" },
  search: { en: "search", zh: "次搜索" },
  read: { en: "file", zh: "个文件" },
  write: { en: "file", zh: "个文件" },
  edit: { en: "file", zh: "个文件" },
  think: { en: "step", zh: "步" },
  other: { en: "tool", zh: "个工具" },
};

/** 中文汇总动词（计数句式用，比单行时态更口语自然） */
export const TOOL_VERB_ZH_GROUP: Record<ToolCallVerb, string> = {
  run: "运行了",
  search: "搜索了",
  read: "阅读了",
  write: "写入了",
  edit: "编辑了",
  think: "思考了",
  other: "使用了",
};

/** 英文汇总动词的过去时（与单行 past 一致） */
export const TOOL_VERB_EN_GROUP: Record<ToolCallVerb, string> = {
  run: "Ran",
  search: "Searched",
  read: "Read",
  write: "Wrote",
  edit: "Edited",
  think: "Thought",
  other: "Used",
};

/**
 * 按动词、状态与语言解析单行动词文案。
 * error 用失败收尾形态；running 用进行时；done 用过去时。
 */
export const resolveVerbLabel = (
  verb: ToolCallVerb,
  status: "running" | "done" | "error",
  locale: ToolCallLocale,
): string => {
  const tenses = locale === "zh" ? ZH_TENSES : EN_TENSES;
  const tense = tenses[verb];
  if (status === "running") return tense.present;
  if (status === "error") return tense.failed;
  return tense.past;
};

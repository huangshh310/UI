/**
 * summarizeToolCalls：把一串连续工具调用折叠成一行汇总文本。
 *
 * 设计灵感来自 monocode（MIT License）activity.rs 的计数汇总（「Ran 2 commands」）
 * 与 t3code（MIT License）work-log 的 summarizeToolGroup 分组聚合，按本仓库的
 * 精简 API 净写：
 * - 按动词聚合、保留首次出现顺序，error 条目计入动词计数另追加失败计数后缀；
 * - 进行中的条目以进行时态单列一段，让汇总行仍能传达「还在干活」；
 * - 单条带宾语时不走计数句式，直接落成过去时整句（「Ran npm test」）。
 */
import type {
  ToolCallLocale,
  ToolCallSummary,
  ToolCallSummaryItem,
  ToolCallVerb,
} from "./tool-call-line.types.js";
import {
  TOOL_VERB_EN_GROUP,
  TOOL_VERB_NOUNS,
  TOOL_VERB_ZH_GROUP,
  resolveVerbLabel,
} from "./tool-call-verbs.js";

/** 英文名词的极简复数化：覆盖动词名词表中的 -ch/-sh/-s/-x/-y 变形 */
const pluralizeEn = (noun: string, count: number): string => {
  if (count <= 1) return noun;
  if (/(s|ch|sh|x)$/.test(noun)) return `${noun}es`;
  if (/[^aeiou]y$/.test(noun)) return `${noun.slice(0, -1)}ies`;
  return `${noun}s`;
};

/** 按动词与完成/进行中分组的聚合桶（桶内顺序即首次出现顺序） */
interface GroupBucket {
  verb: ToolCallVerb;
  running: boolean;
  count: number;
}

/** 把一个聚合桶渲染为计数句式的一段（「Ran 2 commands」「运行了 2 条命令」） */
const renderBucket = (bucket: GroupBucket, locale: ToolCallLocale): string => {
  const noun = TOOL_VERB_NOUNS[bucket.verb][locale];
  if (locale === "zh") {
    const verbLabel = bucket.running
      ? resolveVerbLabel(bucket.verb, "running", "zh")
      : TOOL_VERB_ZH_GROUP[bucket.verb];
    return `${verbLabel} ${bucket.count} ${noun}`;
  }
  const verbLabel = bucket.running
    ? resolveVerbLabel(bucket.verb, "running", "en")
    : TOOL_VERB_EN_GROUP[bucket.verb];
  return `${verbLabel} ${bucket.count} ${pluralizeEn(noun, bucket.count)}`;
};

/** 失败计数后缀：「(1 failed)」「（1 个失败）」 */
const failureSuffix = (failures: number, locale: ToolCallLocale): string => {
  if (failures === 0) return "";
  return locale === "zh" ? `（${failures} 个失败）` : ` (${failures} failed)`;
};

/**
 * 汇总一串连续调用为单行文本与状态标记。
 * error 条目计入动词计数并追加失败后缀；running 条目单独成段使用进行时态。
 */
export const summarizeToolCalls = (
  items: readonly ToolCallSummaryItem[],
  locale: ToolCallLocale = "en",
): ToolCallSummary => {
  const hasError = items.some((item) => item.status === "error");
  const running = items.some((item) => item.status === "running");
  const total = items.length;

  if (total === 0) return { text: "", total, hasError, running };

  // 单条带宾语时不走计数句式：保持与单行 ToolCallLine 一致的「动词+宾语」语言；
  // 无宾语的单条仍然落成计数句式（「Ran 1 command」），避免丢失量级语义
  if (total === 1) {
    const only = items[0]!;
    const object = only.object?.trim();
    if (object) {
      const verbLabel = resolveVerbLabel(only.verb, only.status, locale);
      return { text: `${verbLabel} ${object}`, total, hasError, running };
    }
  }

  // error 条目计入对应动词的完成桶（它们是「做完了但失败」的调用），失败计数单列后缀
  const failures = items.filter((item) => item.status === "error").length;
  const buckets: GroupBucket[] = [];
  for (const item of items) {
    const isRunning = item.status === "running";
    const bucket = buckets.find((b) => b.verb === item.verb && b.running === isRunning);
    if (bucket) bucket.count += 1;
    else buckets.push({ verb: item.verb, running: isRunning, count: 1 });
  }

  const joiner = locale === "zh" ? "，" : ", ";
  const text = buckets.map((bucket) => renderBucket(bucket, locale)).join(joiner);
  return { text: `${text}${failureSuffix(failures, locale)}`, total, hasError, running };
};

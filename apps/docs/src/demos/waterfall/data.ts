/**
 * Waterfall 示例数据：智能体多步追踪、语音链路、流水线步骤，以及后端原始调用记录与 adapter。
 */
import type { WaterfallItem } from "@matt-ui/ui";

export const TRACE_SPANS: WaterfallItem[] = [
  {
    value: "turn-root",
    label: "智能体任务主循环",
    start: 0,
    duration: 1180,
    tone: "signal",
    meta: "3.1k tok",
    children: [
      {
        value: "plan-step",
        label: "意图解析与步骤规划",
        start: 12,
        duration: 165,
        tone: "default",
        meta: "420 tok",
      },
      {
        value: "parallel-tools",
        label: "并发工具调度组",
        start: 185,
        duration: 580,
        tone: "default",
        meta: "2 路并发",
        children: [
          {
            value: "vector-search",
            label: "向量文档召回",
            start: 195,
            duration: 210,
            tone: "success",
            meta: "8 命中",
          },
          {
            value: "metrics-query",
            label: "时序聚合查询",
            start: 205,
            duration: 540,
            tone: "warning",
            meta: "重试 1 次",
          },
        ],
      },
      {
        value: "stream-answer",
        label: "结构化视图流式合成",
        start: 775,
        duration: 405,
        tone: "signal",
        meta: "流式",
      },
    ],
  },
];

export const VOICE_TRACE: WaterfallItem[] = [
  {
    value: "asr",
    label: "语音转写（ASR）",
    start: 0,
    duration: 145,
    tone: "default",
    meta: "145ms",
  },
  {
    value: "planner",
    label: "意图解析与工具并行",
    start: 145,
    duration: 410,
    tone: "signal",
    meta: "410ms",
    children: [
      {
        value: "weather",
        label: "weather.forecast",
        start: 160,
        duration: 180,
        tone: "success",
        meta: "180ms",
      },
      {
        value: "calendar",
        label: "calendar.freeBusy",
        start: 165,
        duration: 295,
        tone: "warning",
        meta: "295ms",
      },
    ],
  },
  {
    value: "tts",
    label: "流式语音合成（首包）",
    start: 555,
    duration: 215,
    tone: "success",
    meta: "215ms",
  },
];

export const PIPELINE_SPANS: WaterfallItem[] = [
  { value: "gateway", label: "边缘鉴权校验", start: 0, duration: 95, tone: "success", meta: "200" },
  {
    value: "context",
    label: "会话记忆装载",
    start: 100,
    duration: 240,
    tone: "default",
    meta: "缓存",
  },
  {
    value: "sandbox",
    label: "沙箱脚本执行",
    start: 350,
    duration: 510,
    tone: "warning",
    meta: "CPU",
  },
  {
    value: "render",
    label: "语义卡片装配",
    start: 870,
    duration: 290,
    tone: "signal",
    meta: "完成",
  },
];

/** 后端 APM 接口返回的原始调用记录：扁平列表，parent 表达嵌套，时间为微秒 */
export interface ApmCallRecord {
  callId: string;
  parent: string | null;
  endpoint: string;
  offsetUs: number;
  latencyUs: number;
  httpStatus: number;
}

export const APM_CALLS: ApmCallRecord[] = [
  {
    callId: "gw",
    parent: null,
    endpoint: "POST /v1/chat",
    offsetUs: 0,
    latencyUs: 1_420_000,
    httpStatus: 200,
  },
  {
    callId: "auth",
    parent: "gw",
    endpoint: "auth.verify",
    offsetUs: 8_000,
    latencyUs: 62_000,
    httpStatus: 200,
  },
  {
    callId: "rag",
    parent: "gw",
    endpoint: "retrieval.search",
    offsetUs: 75_000,
    latencyUs: 388_000,
    httpStatus: 200,
  },
  {
    callId: "llm",
    parent: "gw",
    endpoint: "llm.complete",
    offsetUs: 470_000,
    latencyUs: 910_000,
    httpStatus: 429,
  },
  {
    callId: "cache",
    parent: "rag",
    endpoint: "cache.lookup",
    offsetUs: 80_000,
    latencyUs: 24_000,
    httpStatus: 304,
  },
];

/** adapter：微秒换算为毫秒，HTTP 状态码映射为色调与指标列 */
export const toWaterfallItems = (records: ApmCallRecord[]): WaterfallItem[] => {
  const toItem = (record: ApmCallRecord): WaterfallItem => ({
    value: record.callId,
    label: record.endpoint,
    start: record.offsetUs / 1000,
    duration: record.latencyUs / 1000,
    tone:
      record.httpStatus >= 400 ? "destructive" : record.httpStatus === 304 ? "success" : "default",
    meta: String(record.httpStatus),
    children: records.filter((child) => child.parent === record.callId).map(toItem),
  });
  return records.filter((record) => record.parent === null).map(toItem);
};

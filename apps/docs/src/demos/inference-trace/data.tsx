import type { InferenceTraceData, InferenceTraceStep } from "@matt-ui/motion";
import { MetaIcon, QwenIcon } from "../_shared/ai-brand-icons";

export const LlamaMark = () => <MetaIcon className="size-4" />;

export const LocalChipMark = () => <QwenIcon className="size-4" />;

export const LLAMA_TOTAL_MS = 5630;
export const LLAMA_FIRST_TOKEN_MS = 1190;
export const LLAMA_TOTAL_TOKENS = 187;

export function buildLlamaSteps(nowMs: number): InferenceTraceStep[] {
  const decodeStart = 1190;
  const decodeEnd = 5600;
  const ratio = Math.max(0, Math.min(1, (nowMs - decodeStart) / (decodeEnd - decodeStart)));
  const currentTokens = Math.round(ratio * LLAMA_TOTAL_TOKENS);

  return [
    { id: "load", label: "加载权重", detail: "4.9 GB", start: 0, end: 820, kind: "load" },
    {
      id: "tokenize",
      label: "分词",
      detail: "1,240 tokens",
      start: 820,
      end: 842,
      kind: "tokenize",
    },
    {
      id: "prefill",
      label: "预填充",
      detail: "1,240 tokens",
      start: 842,
      end: 1190,
      kind: "prefill",
    },
    { id: "cache", label: "KV 缓存", detail: "1.4 GB", start: 842, end: 5602, kind: "cache" },
    {
      id: "decode",
      label: "解码生成",
      detail: `${currentTokens} tokens`,
      start: decodeStart,
      end: decodeEnd,
      kind: "decode",
    },
    { id: "stream", label: "流式输出", detail: "客户端", start: 1210, end: 5630, kind: "stream" },
  ];
}

export function computeLlamaMetrics(nowMs: number): { tokens: number; speed: number } {
  const decodeElapsed = Math.max(0, Math.min(nowMs, 5600) - 1190);
  if (decodeElapsed <= 0) return { tokens: 0, speed: 0 };
  const ratio = decodeElapsed / (5600 - 1190);
  const tokens = Math.round(ratio * LLAMA_TOTAL_TOKENS);
  const speed = decodeElapsed >= 4410 ? 43.1 : Number((41.8 + ratio * 1.3).toFixed(1));
  return { tokens, speed };
}

export const COLD_START_TRACE: InferenceTraceData = {
  model: {
    name: "Qwen 2.5 14B",
    detail: "Q4_K_M · Ollama · M3 Max",
    icon: <LocalChipMark />,
  },
  firstToken: 1880,
  tokens: 168,
  speed: 38.4,
  steps: [
    { id: "load", label: "加载权重", detail: "8.9 GB", start: 0, end: 1420, kind: "load" },
    {
      id: "tokenize",
      label: "分词",
      detail: "960 tokens",
      start: 1420,
      end: 1445,
      kind: "tokenize",
    },
    {
      id: "prefill",
      label: "预填充",
      detail: "960 tokens",
      start: 1445,
      end: 1880,
      kind: "prefill",
    },
    { id: "cache", label: "KV 缓存", detail: "2.1 GB", start: 1445, end: 6220, kind: "cache" },
    {
      id: "decode",
      label: "解码生成",
      detail: "168 tokens",
      start: 1880,
      end: 6210,
      kind: "decode",
    },
    { id: "stream", label: "流式输出", detail: "SSE", start: 1900, end: 6240, kind: "stream" },
  ] satisfies InferenceTraceStep[],
};

export const WARM_CACHE_TRACE: InferenceTraceData = {
  model: {
    name: "Qwen 2.5 14B",
    detail: "Q4_K_M · 常驻显存 · M3 Max",
    icon: <LocalChipMark />,
  },
  firstToken: 420,
  tokens: 168,
  speed: 52.8,
  steps: [
    { id: "load", label: "加载权重", detail: "已常驻", start: 0, end: 12, kind: "load" },
    { id: "tokenize", label: "分词", detail: "960 tokens", start: 12, end: 36, kind: "tokenize" },
    { id: "prefill", label: "预填充", detail: "960 tokens", start: 36, end: 420, kind: "prefill" },
    { id: "cache", label: "KV 缓存", detail: "命中前缀", start: 36, end: 3920, kind: "cache" },
    {
      id: "decode",
      label: "解码生成",
      detail: "168 tokens",
      start: 420,
      end: 3910,
      kind: "decode",
    },
    { id: "stream", label: "流式输出", detail: "SSE", start: 438, end: 3950, kind: "stream" },
  ] satisfies InferenceTraceStep[],
};

/** Llama 3.1 8B 在 nowMs 时刻的推理轨迹 */
export function buildLlamaTrace(nowMs: number): InferenceTraceData {
  const metrics = computeLlamaMetrics(nowMs);
  return {
    model: { name: "Llama 3.1 8B", detail: "Q4_K_M · MacBook Pro M3 Max", icon: <LlamaMark /> },
    steps: buildLlamaSteps(nowMs),
    firstToken: LLAMA_FIRST_TOKEN_MS,
    tokens: metrics.tokens,
    speed: metrics.speed,
  };
}

/** 推理服务返回的原始结构：字段命名由后端决定 */
export interface OllamaTraceResponse {
  model: string;
  quantization: string;
  load_duration_ms: number;
  prompt_eval_count: number;
  prompt_eval_duration_ms: number;
  eval_count: number;
  eval_duration_ms: number;
}

export const OLLAMA_TRACE_RESPONSE: OllamaTraceResponse = {
  model: "mistral-nemo:12b",
  quantization: "Q5_K_M",
  load_duration_ms: 640,
  prompt_eval_count: 812,
  prompt_eval_duration_ms: 310,
  eval_count: 204,
  eval_duration_ms: 4120,
};

/** 把 Ollama 风格的计时字段转换为 InferenceTraceData */
export const toInferenceTrace = (res: OllamaTraceResponse): InferenceTraceData => {
  const prefillEnd = res.load_duration_ms + res.prompt_eval_duration_ms;
  const decodeEnd = prefillEnd + res.eval_duration_ms;
  return {
    model: { name: res.model, detail: res.quantization },
    firstToken: prefillEnd,
    tokens: res.eval_count,
    speed: res.eval_count / (res.eval_duration_ms / 1000),
    steps: [
      { id: "load", label: "Load", start: 0, end: res.load_duration_ms, kind: "load" },
      {
        id: "prefill",
        label: "Prompt eval",
        detail: `${res.prompt_eval_count} tokens`,
        start: res.load_duration_ms,
        end: prefillEnd,
        kind: "prefill",
      },
      {
        id: "decode",
        label: "Eval",
        detail: `${res.eval_count} tokens`,
        start: prefillEnd,
        end: decodeEnd,
        kind: "decode",
      },
    ],
  };
};

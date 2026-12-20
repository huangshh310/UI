import type { InferenceTraceStep } from "@matt-ui/motion";
import { Cpu } from "lucide-react";

export const LlamaMark = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="var(--ui-trail)"
    strokeWidth="2.1"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-4"
    aria-hidden="true"
  >
    <path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z" />
  </svg>
);

export const LocalChipMark = () => (
  <Cpu className="size-4 text-(--ui-context-summary)" aria-hidden="true" />
);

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

export const COLD_START_TRACE = {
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

export const WARM_CACHE_TRACE = {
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

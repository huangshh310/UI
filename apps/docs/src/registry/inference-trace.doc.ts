/**
 * InferenceTrace 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const INFERENCE_TRACE_DOC: ComponentDoc = {
  slug: "inference-trace",
  name: "Inference Trace",
  description:
    "将本地模型单次推理请求的权重加载、分词、预填充、KV 缓存、解码与流式输出绘制在同一时间轴瀑布图中，直观展示首字延迟（TTFT）与吞吐速率（tok/s）。数据由使用者提供并可经 adapter 从推理服务的计时字段转换，支持加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "inference-trace",
  usage: `import { InferenceTrace, type InferenceTraceData } from "@/components/ui/inference-trace";

// 推理服务返回的原始计时结构，字段命名由你的后端决定
interface TraceResponse {
  model: string;
  load_ms: number;
  prefill_ms: number;
  decode_ms: number;
  output_tokens: number;
}

const toTrace = (res: TraceResponse): InferenceTraceData => {
  const ttft = res.load_ms + res.prefill_ms;
  return {
    model: { name: res.model },
    firstToken: ttft,
    tokens: res.output_tokens,
    speed: res.output_tokens / (res.decode_ms / 1000),
    steps: [
      { id: "load", label: "加载权重", start: 0, end: res.load_ms, kind: "load" },
      { id: "prefill", label: "预填充", start: res.load_ms, end: ttft, kind: "prefill" },
      { id: "decode", label: "解码生成", start: ttft, end: ttft + res.decode_ms, kind: "decode" },
    ],
  };
};

export function TracePanel({ response, isLoading, error, refetch }: {
  response?: TraceResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <InferenceTrace
      data={response}
      adapter={toTrace}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 本地模型推理瀑布图与实时重播",
      description:
        'surface="clean" 风格：6 阶段同轴瀑布条、蓝色首字参考虚线、分段解码条纹、运行中扫光光标与底部 TTFT / tok/s / Token 汇总栏，支持切换生成中状态或实时重播。',
      file: "inference-trace/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动瀑布图区域的加载骨架、空态与带重试的错误态；模型标题栏在各状态下保持可见。",
      file: "inference-trace/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入推理服务计时字段",
      description:
        "data 直接传入 Ollama 风格的原始计时响应，adapter 转换为阶段瀑布；同时演示 formatDuration 与 labels 覆盖。",
      file: "inference-trace/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 胶囊状态徽章与圆润瀑布条",
      description:
        'surface="classic" 风格：16px 卡片圆角、34px 模型图标框、胶囊形完成状态徽章与 11px 胶囊圆角瀑布条。',
      file: "inference-trace/classic.tsx",
      directory: false,
    },
    {
      slug: "cold-vs-warm",
      name: "固定时间轴 · 冷启动与热缓存对比",
      description:
        "通过固定 span={7000} 锁定时间刻度尺，直观对比首次加载权重与显存常驻热缓存下的首字延迟与解码吞吐差异。",
      file: "inference-trace/cold-vs-warm.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "InferenceTraceData | TSource",
      defaultValue: "—",
      description:
        "推理数据：model（name、detail、icon）、steps，可选 firstToken、tokens、speed；缺省或无阶段时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => InferenceTraceData",
      defaultValue: "—",
      description: "把自有接口数据转换为 InferenceTraceData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有阶段为 success，否则为 empty。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "全部阶段最大结束时间",
      description:
        "请求当前已进行的毫秒数；驱动 waiting / running / done 三态与右上角状态徽章计时。",
    },
    {
      name: "span",
      type: "number",
      defaultValue: "自动向上取整",
      description: "时间轴总跨度（毫秒）；在实时生成或对比场景中可保持刻度尺稳定不跳动。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "双视觉表面：clean 为轻量圆角条带，classic 为胶囊徽章与圆润条带。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "ms / s 两档",
      description: "覆盖时长格式化（状态徽章、阶段耗时、首字延迟）。",
    },
    {
      name: "formatValue",
      type: "(value: number, decimals: number) => string",
      defaultValue: "千分位分组",
      description: "覆盖数值格式化（输出 token 数、吞吐速率）。",
    },
    {
      name: "labels",
      type: "Partial<InferenceTraceLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖内部文案：title（区域名称）、done、running、firstToken、tokens、speed 与状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "根元素使用 article 语义容器，aria-label 取自 labels.title，加载态标记 aria-busy、错误态以 role=alert 播报；避免多实例页面触发地标重名，阶段列表采用语义化无序列表呈现。",
    "所有装饰图标与时间轴参考线标记 aria-hidden，数据文本启用 tabular-nums 等宽数字对齐。",
    "容器查询自动适配窄屏（<= 420px 时瀑布条折行铺满，避免内容裁剪或横向溢出）。",
    "状态徽章弹性入场与运行中扫光光标遵循 prefers-reduced-motion 降级。",
  ],
};

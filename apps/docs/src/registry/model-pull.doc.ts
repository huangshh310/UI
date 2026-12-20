import type { ComponentDoc } from "./registry.types";

export const MODEL_PULL_DOC: ComponentDoc = {
  slug: "model-pull",
  name: "Model Pull",
  description:
    "本地模型分片拉取与显存加载进度面板，数据由使用者提供并支持 adapter 转换，覆盖拉取中、摘要校验、载入显存、已就绪与失败五阶段以及加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "model-pull",
  usage: `import { ModelPull, type ModelPullData } from "@/components/ui/model-pull";

interface DaemonPullJob {
  repo: string;
  stage: ModelPullData["phase"];
  bps: number;
  etaSec: number;
  files: { id: string; name: string; total: number; done: number }[];
}

const toPullData = (job: DaemonPullJob): ModelPullData => ({
  model: { name: job.repo },
  phase: job.stage,
  speed: job.bps,
  eta: job.etaSec,
  layers: job.files.map((f) => ({ id: f.id, label: f.name, size: f.total, done: f.done })),
});

export function LocalPullCard({ job, isLoading, error, retry, launch }: {
  job?: DaemonPullJob;
  isLoading: boolean;
  error?: string;
  retry: () => void;
  launch: (name: string) => void;
}) {
  return (
    <ModelPull
      title="模型拉取"
      data={job}
      adapter={toPullData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={retry}
      onRun={(model) => launch(model.name)}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 五阶段交互切换与逐层进度",
      description:
        'surface="clean" 风格：顶部支持切换拉取中 / 校验中 / 载入显存 / 已就绪 / 失败五态，展示速率、剩余时间及失败重试操作。',
      file: "model-pull/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "通过 status 切换加载骨架、空态与带重试的错误态，标题栏在非成功态下保持可见。",
      file: "model-pull/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入本地守护进程协议",
      description: "直接传入后端原始任务结构并经 adapter 转换，同时演示英文文案覆盖。",
      file: "model-pull/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 就绪状态与运行入口",
      description: 'surface="classic" 风格：16px 圆角卡片、胶囊态完成徽章与底部直接启动按钮。',
      file: "model-pull/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ModelPullData | TSource",
      defaultValue: "—",
      description:
        "拉取任务数据，包含 model、layers、phase 及可选 speed、eta、loaded、failureReason；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ModelPullData",
      defaultValue: "—",
      description: "把自有接口数据转换为 ModelPullData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: '错误态（status="error"）展示的错误信息。',
    },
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
      name: "title",
      type: "ReactNode",
      defaultValue: '"模型拉取进度"',
      description: "非成功态下的卡片标题。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "formatValue",
      type: "(bytes: number) => string",
      defaultValue: "B / KB / MB / GB",
      description: "覆盖字节容量格式化规则。",
    },
    {
      name: "formatSpeed",
      type: "(bytesPerSec: number) => string",
      defaultValue: "KB/s / MB/s / GB/s",
      description: "覆盖下载速率格式化规则。",
    },
    {
      name: "formatEta",
      type: "(seconds: number) => string",
      defaultValue: "mm:ss",
      description: "覆盖剩余时间格式化规则。",
    },
    {
      name: "labels",
      type: "Partial<ModelPullLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖阶段名称、状态徽章、按钮与加载/空/错误态文案。",
    },
    {
      name: "onRun",
      type: "(model: PullModel) => void",
      defaultValue: "—",
      description: "就绪阶段点击运行按钮时触发并回传模型信息；未提供时不渲染入口。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "数据错误态或拉取失败阶段点击重试按钮时触发；未提供时不渲染入口。",
    },
  ],
  accessibility: [
    "卡片通过 aria-labelledby 关联模型名称或标题，加载态标记 aria-busy，错误态以 role=alert 提示。",
    "所有交互按钮使用原生 button 与清晰可访问名称，进度条动画遵循 prefers-reduced-motion。",
  ],
};

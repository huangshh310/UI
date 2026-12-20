import ModelPullBasicDemo from "@/demos/model-pull/basic";
import ModelPullClassicDemo from "@/demos/model-pull/classic";
import type { ComponentDoc } from "./registry.types";

export const MODEL_PULL_DOC: ComponentDoc = {
  slug: "model-pull",
  name: "Model Pull",
  description:
    "本地模型分片拉取与显存加载进度面板，支持拉取中、摘要校验、载入显存、已就绪与失败重试五种阶段状态及逐层进度追踪。",
  category: "ai",
  registryName: "model-pull",
  dependencies: ["motion", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { ModelPull } from "@/components/ui/model-pull";

<ModelPull
  model={{ name: "Llama 3.1 8B", detail: "Q4_K_M · 4.92 GB" }}
  layers={layers}
  phase="pulling"
  speed={148 * 1024 * 1024}
  eta={19}
/>`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 五阶段交互切换与逐层进度",
      description:
        'surface="clean" 风格：顶部支持切换拉取中 / 校验中 / 载入显存 / 已就绪 / 失败五态，展示速率、剩余时间、SHA256 摘要及失败重试操作。',
      file: "model-pull/basic.tsx",
      Demo: ModelPullBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic · 就绪状态与运行入口",
      description: 'surface="classic" 风格：16px 圆角卡片、胶囊态完成徽章与底部直接启动按钮。',
      file: "model-pull/classic.tsx",
      Demo: ModelPullClassicDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "model",
      type: "PullModel",
      defaultValue: "必填",
      description: "模型名称、格式副文案与自定义图标。",
    },
    {
      name: "layers",
      type: "PullLayer[]",
      defaultValue: "必填",
      description: "模型分片与附属文件层，含总大小、已完成大小、分片号与摘要。",
    },
    {
      name: "phase",
      type: '"pulling" | "verifying" | "loading" | "ready" | "failed"',
      defaultValue: "必填",
      description: "当前拉取流水线所处阶段。",
    },
    {
      name: "speed / eta / loaded / error",
      type: "number / number / number / string",
      defaultValue: "—",
      description: "下载速率（bytes/s）、预计剩余秒数、显存加载比例与失败说明。",
    },
    {
      name: "onRun / onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "就绪后的启动回调与失败态重试回调。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
  ],
  accessibility: [
    "主进度条通过 sr-only progress 元素暴露数值语义，视觉轨道遵循 prefers-reduced-motion。",
    "所有交互按钮使用原生 button 与清晰可访问名称，错误原因在失败态明确展示。",
  ],
};

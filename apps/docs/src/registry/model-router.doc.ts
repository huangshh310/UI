import { ModelRouterBasic } from "@/demos/model-router/basic";
import { ModelRouterClassic } from "@/demos/model-router/classic";
import type { ComponentDoc } from "./registry.types";

export const MODEL_ROUTER_DOC: ComponentDoc = {
  slug: "model-router",
  name: "Model Router",
  category: "ai",
  registryName: "model-router",
  createdAt: "2026-12-18",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "AI 网关多模型流量分流与策略发布面板：以彩色光束流向图直观呈现各模型流量占比，支持在成本优先、均衡、质量优先策略间切换并实时计算综合每千 token 成本及相对线上策略的涨跌幅，内置故障回退规则与异步部署/撤销流程。",
  usage: `import { Claude, Gemini, Grok, OpenAI } from "@lobehub/icons";
import { ModelRouter, type RouterModel, type RouterPolicy, type RouterStrategy } from "@/components/ui/model-router";
import { useState } from "react";

const models: RouterModel[] = [
  { id: "opus", name: "Claude Opus 5.5", provider: "Anthropic", logo: <Claude.Color size={15} />, p95: 2.16, cost: 0.0126 },
  { id: "gpt", name: "GPT-5.5", provider: "OpenAI", logo: <OpenAI size={15} />, p95: 1.34, cost: 0.0048 },
  { id: "gemini", name: "Gemini 3 Flash", provider: "Google", logo: <Gemini.Color size={15} />, p95: 0.64, cost: 0.0007 },
  { id: "grok", name: "Grok 5 Fast", provider: "xAI", logo: <Grok size={15} />, p95: 1.09, cost: 0.0019 },
];

const strategies: RouterStrategy[] = [
  { id: "cost", label: "成本优先", shares: { opus: 6, gpt: 21, gemini: 49, grok: 24 } },
  { id: "balanced", label: "均衡", shares: { opus: 17, gpt: 42, gemini: 27, grok: 14 } },
  { id: "quality", label: "质量优先", shares: { opus: 58, gpt: 30, gemini: 8, grok: 4 } },
];

export function Demo() {
  const [live, setLive] = useState<RouterPolicy>({
    strategy: "balanced",
    fallback: { enabled: true, from: "opus", to: "gpt" },
  });
  const [version, setVersion] = useState(14);

  return (
    <ModelRouter
      environment="chat-prod"
      version={version}
      models={models}
      strategies={strategies}
      live={live}
      onDeploy={async (next) => {
        setLive(next);
        setVersion((v) => v + 1);
      }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与策略成本对比发布",
      description:
        "默认 Clean 视觉预设：上方展示综合成本与右侧策略切换器，中段以贝塞尔流量带与发光光束展示分流比例，下方为包含占比条、p95 延迟与每千 token 单价的路由表、故障回退栏以及异步部署/撤销页脚。",
      file: "model-router/basic.tsx",
      Demo: ModelRouterBasic,
    },
    {
      slug: "classic",
      name: "Classic 胶囊风格与紧凑路由表",
      description:
        '使用 surface="classic" 胶囊圆角按钮与堆叠式策略切换器，隐藏 p95 列保留核心占比与价格信息，适配精简版网关控制台。',
      file: "model-router/classic.tsx",
      Demo: ModelRouterClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "models",
      type: "readonly RouterModel[]",
      defaultValue: "必填",
      description:
        "路由目标模型数组（id、name、provider、logo、color、p95 秒数、cost 每 1K tokens 价格）；每项对应流向图一条曲线与路由表一行。",
    },
    {
      name: "strategies",
      type: "readonly RouterStrategy[]",
      defaultValue: "必填",
      description:
        "可选分流策略（id、label、shares）；未提供 shares 时均分流量，总和不为 100 时按比例自动缩放归一化。",
    },
    {
      name: "live",
      type: "RouterPolicy",
      defaultValue: "必填",
      description:
        "当前线上生效策略（strategy 与 fallback 规则），用于初始化草稿并作为综合成本涨跌幅对比基准。",
    },
    {
      name: "version / environment",
      type: "number / string",
      defaultValue: "1 / 无",
      description: "当前线上策略版本号（每次成功部署自动递增）与运行环境标识（显示在头部与页脚）。",
    },
    {
      name: "onDeploy / onChange",
      type: "(policy) => void | Promise<void> / (policy) => void",
      defaultValue: "无",
      description: "部署回调（返回 Promise 期间进入部署中态）与每次策略或回退编辑回调。",
    },
    {
      name: "title / surface / currencySymbol",
      type: 'string / "clean" | "classic" / string',
      defaultValue: '"模型路由器" / "clean" / "$"',
      description: "面板标题（同时作为 section 可访问名称）、视觉预设与价格币种符号。",
    },
  ],
  accessibility: [
    '策略切换器使用单 Tab 停靠点的 role="radiogroup"，支持方向键切换；故障回退开关使用原生 role="switch"。',
    "两个回退模型选择器支持 Enter、Space 与方向键展开菜单，菜单内响应 ↑ / ↓ / Home / End / Enter，按 Esc 关闭并归还焦点；自动防止起止模型重复。",
    '上方流向 SVG 标记 aria-hidden="true" 仅作视觉增强，所有分流、延迟与单价数据均由语义化 <table> 承载。',
    '点击「撤销」后焦点自动移至「部署策略」按钮避免焦点丢失；状态变更通过 <output aria-live="polite"> 播报，所有光束与滚动动效受 prefers-reduced-motion 保护。',
  ],
};

"use client";

import { Claude, Gemini, Grok, OpenAI } from "@lobehub/icons";
import { ModelRouter, type RouterModel, type RouterPolicy, type RouterStrategy } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";

const GATEWAY_MODELS: readonly RouterModel[] = [
  {
    id: "opus",
    name: "Claude Opus 5.5",
    provider: "Anthropic",
    logo: <Claude.Color size={15} />,
    color: "#f04438",
    p95: 2.16,
    cost: 0.0126,
  },
  {
    id: "gpt",
    name: "GPT-5.5",
    provider: "OpenAI",
    logo: <OpenAI size={15} />,
    color: "#e8b000",
    p95: 1.34,
    cost: 0.0048,
  },
  {
    id: "gemini",
    name: "Gemini 3 Flash",
    provider: "Google",
    logo: <Gemini.Color size={15} />,
    color: "#5fc88a",
    p95: 0.64,
    cost: 0.0007,
  },
  {
    id: "grok",
    name: "Grok 5 Fast",
    provider: "xAI",
    logo: <Grok size={15} />,
    color: "#0190fe",
    p95: 1.09,
    cost: 0.0019,
  },
];

const STRATEGIES: readonly RouterStrategy[] = [
  { id: "cost", label: "成本优先", shares: { opus: 6, gpt: 21, gemini: 49, grok: 24 } },
  { id: "balanced", label: "均衡", shares: { opus: 17, gpt: 42, gemini: 27, grok: 14 } },
  { id: "quality", label: "质量优先", shares: { opus: 58, gpt: 30, gemini: 8, grok: 4 } },
];

const INITIAL_POLICY: RouterPolicy = {
  strategy: "balanced",
  fallback: { enabled: true, from: "opus", to: "gpt" },
};

export function ModelRouterBasic() {
  const [live, setLive] = useState<RouterPolicy>(INITIAL_POLICY);
  const [version, setVersion] = useState(14);
  const [resetKey, setResetKey] = useState(0);

  const handleDeploy = async (next: RouterPolicy) => {
    await new Promise((resolve) => setTimeout(resolve, 650));
    setLive(next);
    setVersion((v) => v + 1);
  };

  const handleReset = () => {
    setLive(INITIAL_POLICY);
    setVersion(14);
    setResetKey((k) => k + 1);
  };

  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col gap-3 py-2">
      <ModelRouter
        key={resetKey}
        title="模型路由器"
        environment="chat-prod"
        version={version}
        models={GATEWAY_MODELS}
        strategies={STRATEGIES}
        live={live}
        onDeploy={handleDeploy}
      />

      <div className="flex items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
        <span>切换策略对比综合成本，调整回退规则并部署发布</span>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw aria-hidden="true" className="size-3" />
          <span>重置演示</span>
        </button>
      </div>
    </div>
  );
}

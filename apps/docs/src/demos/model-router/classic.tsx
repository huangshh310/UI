"use client";

import { Claude, DeepSeek, Gemini, OpenAI } from "@lobehub/icons";
import { ModelRouter, type RouterModel, type RouterPolicy, type RouterStrategy } from "@matt-ui/ui";
import { useState } from "react";

const CLASSIC_MODELS: readonly RouterModel[] = [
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
    id: "deepseek",
    name: "DeepSeek R1",
    provider: "DeepSeek",
    logo: <DeepSeek.Color size={15} />,
    color: "#0190fe",
    p95: 1.18,
    cost: 0.0014,
  },
];

const CLASSIC_STRATEGIES: readonly RouterStrategy[] = [
  { id: "cost", label: "成本优先", shares: { opus: 6, gpt: 21, gemini: 49, deepseek: 24 } },
  { id: "balanced", label: "均衡", shares: { opus: 17, gpt: 42, gemini: 27, deepseek: 14 } },
  { id: "quality", label: "质量优先", shares: { opus: 58, gpt: 30, gemini: 8, deepseek: 4 } },
];

const INITIAL_LIVE: RouterPolicy = {
  strategy: "balanced",
  fallback: { enabled: true, from: "opus", to: "gpt" },
};

export function ModelRouterClassic() {
  const [live, setLive] = useState<RouterPolicy>(INITIAL_LIVE);
  const [version, setVersion] = useState(8);

  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col py-2">
      <ModelRouter
        surface="classic"
        title="模型路由器"
        environment="agent-eu"
        version={version}
        models={CLASSIC_MODELS}
        strategies={CLASSIC_STRATEGIES}
        live={live}
        onDeploy={async (next) => {
          await new Promise((resolve) => setTimeout(resolve, 500));
          setLive(next);
          setVersion((v) => v + 1);
        }}
      />
    </div>
  );
}

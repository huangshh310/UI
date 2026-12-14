"use client";
import { FallbackChain, type FallbackAttempt } from "@matt-ui/motion";
import Claude from "@lobehub/icons/es/Claude";
import OpenAI from "@lobehub/icons/es/OpenAI";
import Gemini from "@lobehub/icons/es/Gemini";
import { useState, useEffect } from "react";
import Grok from "@lobehub/icons/es/Grok";
import Azure from "@lobehub/icons/es/Azure";
import Bedrock from "@lobehub/icons/es/Bedrock";
import VertexAI from "@lobehub/icons/es/VertexAI";
import XAI from "@lobehub/icons/es/XAI";
import OpenRouter from "@lobehub/icons/es/OpenRouter";
import { HubSpotLogo, SlackLogo } from "@/demos/agent-mailroom/logos";
const models: FallbackAttempt[] = [
  {
    id: "a",
    model: "Claude Opus 5.5",
    provider: "AWS Bedrock",
    providerLogo: <Bedrock.Color size={16} />,
    logo: <Claude.Color size={16} />,
    region: "us-east-1",
    status: "failed",
    reason: "Rate limited · 429",
    duration: 1600,
    timeout: 5000,
    cost: 0,
  },
  {
    id: "b",
    model: "GPT-6",
    provider: "Azure OpenAI",
    providerLogo: <Azure.Color size={16} />,
    logo: <OpenAI size={16} />,
    status: "failed",
    reason: "Timed out",
    duration: 5000,
    timeout: 5000,
    cost: 0.0006,
  },
  {
    id: "c",
    model: "Gemini 3.8 Pro",
    provider: "Google Vertex",
    providerLogo: <VertexAI.Color size={16} />,
    logo: <Gemini.Color size={16} />,
    status: "answered",
    note: "412 tokens",
    duration: 1900,
    timeout: 5000,
    cost: 0.0021,
  },
  {
    id: "d",
    model: "Grok 4",
    logo: <Grok size={16} />,
    providerLogo: <XAI size={16} />,
    provider: "xAI",
    status: "skipped",
    timeout: 5000,
  },
];
function atTime(ms: number, fail: boolean) {
  let start = 0;
  return models.map((base, i): FallbackAttempt => {
    const model: FallbackAttempt =
      fail && i >= 2
        ? {
            ...base,
            status: "failed",
            reason: "Service unavailable",
            duration: 1200,
            note: undefined,
          }
        : base;
    const from = start;
    start += model.duration ?? 0;
    if (ms >= start) return model;
    const trying = ms >= from;
    return {
      ...model,
      status: trying ? "trying" : "waiting",
      startedAt: trying ? from : undefined,
      cost: undefined,
      reason: undefined,
      duration: undefined,
      note: undefined,
    };
  });
}
const request = {
  name: "HubSpot · #4821",
  logo: <OpenRouter size={16} />,
  details: [{ label: "Source", value: <HubSpotLogo /> }],
  text: "Summarize the checkout incident and identify the affected users.",
};
const response = {
  name: "Slack · #support-escalations",
  logo: <SlackLogo />,
  text: "Checkout is failing for EU cards. The payment team is investigating.",
};

export function FallbackChainBasic() {
  const [ms, tick] = useState(0);
  const [fail, choose] = useState(false);
  const running = ms < 10000;
  useReplay(ms, tick);
  function retry() {
    choose(false);
    tick(0);
  }
  return (
    <div className="grid w-full min-w-0 gap-3">
      <FallbackChain
        attempts={atTime(ms, fail)}
        now={ms}
        title="Summarize support ticket"
        route="openrouter/auto"
        request={request}
        response={response}
        onRetry={retry}
      />
      {!running && (
        <div className="flex justify-center gap-3 text-xs text-muted-foreground">
          <button
            type="button"
            className="cursor-pointer rounded-md px-2 py-1 ring-1 ring-border"
            onClick={retry}
          >
            Replay
          </button>
          <button
            className="cursor-pointer rounded-md px-2 py-1 ring-1 ring-border"
            type="button"
            onClick={() => {
              choose(true);
              tick(10000);
            }}
          >
            Fail all models
          </button>
        </div>
      )}
    </div>
  );
}
function useReplay(ms: number, tick: React.Dispatch<React.SetStateAction<number>>) {
  const running = ms < 10000;
  useEffect(() => {
    if (!running) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => tick(10000));
      return () => cancelAnimationFrame(frame);
    }
    const timer = setInterval(() => tick((t) => t + 100), 100);
    return () => clearInterval(timer);
  }, [running, tick]);
}

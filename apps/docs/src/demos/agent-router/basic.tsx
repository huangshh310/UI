"use client";

import { AgentRouter, type RouterRequest } from "@matt-ui/motion";
import { useCallback, useEffect, useState } from "react";
import { AGENT_ROUTER_AGENTS, AGENT_ROUTER_HUB, AGENT_ROUTER_TICKETS } from "./data";

const CYCLE_IDS = ["tk-6112", "tk-7208", "tk-9104"] as const;

function advanceCycle(prev: readonly RouterRequest[], step: number): readonly RouterRequest[] {
  const activeId = CYCLE_IDS[step % CYCLE_IDS.length];
  const isRoutingPhase = step % 2 === 0;
  return prev.map((req) => {
    if (req.id !== activeId) {
      if (req.status === "routing" || req.status === "new") {
        const isHuman = req.agentId === "human";
        return { ...req, status: isHuman ? "escalated" : "routed" };
      }
      return req;
    }
    if (isRoutingPhase) return { ...req, status: "routing" };
    return { ...req, status: req.agentId === "human" ? "escalated" : "routed" };
  });
}

export default function AgentRouterBasicDemo() {
  const [requests, setRequests] = useState<readonly RouterRequest[]>(AGENT_ROUTER_TICKETS);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStep((prev) => {
        const next = prev + 1;
        setRequests((list) => advanceCycle(list, next));
        return next;
      });
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  const handleReroute = useCallback((requestId: string, targetAgentId: string) => {
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const score = req.scores?.[targetAgentId] ?? req.confidence;
        return {
          ...req,
          agentId: targetAgentId,
          status: targetAgentId === "human" ? "escalated" : "routed",
          confidence: score,
        };
      }),
    );
  }, []);

  return (
    <div className="flex w-full items-center justify-center p-2">
      <AgentRouter
        data={{
          title: "工单路由收件箱",
          subtitle: `实时路由演练（第 ${step + 1} 拍）· 点击任务卡可随时改派`,
          router: AGENT_ROUTER_HUB,
          agents: AGENT_ROUTER_AGENTS,
          requests,
        }}
        onReroute={handleReroute}
      />
    </div>
  );
}

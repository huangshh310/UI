"use client";

import { LiveSession, type AgentSteeringRunState, type LiveSessionData } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";
import { LIVE_SESSION_SAMPLE_DATA } from "./data";

interface ExternalSessionEnvelope {
  sessionId: string;
  goal: string;
  payload: LiveSessionData;
}

const REMOTE_ENVELOPE: ExternalSessionEnvelope = {
  sessionId: "sess-2026-pricing",
  goal: "外部会话映射 · 本周五前上线新版定价页",
  payload: LIVE_SESSION_SAMPLE_DATA,
};

const FOCUS_OPTIONS: readonly { id: string | null; label: string }[] = [
  { id: null, label: "全部成员" },
  { id: "orchestrator", label: "编排器" },
  { id: "researcher", label: "调研员" },
  { id: "writer", label: "撰稿员" },
  { id: "engineer", label: "工程师" },
];

const toLiveSessionData = (raw: ExternalSessionEnvelope): LiveSessionData => ({
  ...raw.payload,
  task: raw.goal,
});

export default function LiveSessionAdapterDemo() {
  const [focusAgent, setFocusAgent] = useState<string | null>("researcher");
  const [runState, setRunState] = useState<AgentSteeringRunState>("running");

  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {FOCUS_OPTIONS.map((item) => (
          <Button
            key={item.id ?? "all"}
            size="sm"
            variant={focusAgent === item.id ? "primary" : "outline"}
            onClick={() => setFocusAgent(item.id)}
          >
            {item.label}
          </Button>
        ))}
        <Button
          size="sm"
          variant="outline"
          onClick={() => setRunState((prev) => (prev === "paused" ? "running" : "paused"))}
        >
          {runState === "paused" ? "恢复团队计划" : "暂停团队计划"}
        </Button>
      </div>
      <LiveSession
        data={REMOTE_ENVELOPE}
        adapter={toLiveSessionData}
        live
        focusAgent={focusAgent}
        onFocusAgentChange={setFocusAgent}
        runState={runState}
        onPause={() => setRunState("paused")}
        onResume={() => setRunState("running")}
      />
    </div>
  );
}

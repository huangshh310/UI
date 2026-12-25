"use client";

import {
  MultiAgentRun,
  type MultiAgentBadgeMark,
  type MultiAgentRunData,
  type MultiAgentSubagentState,
} from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface ExternalOrchestratorRun {
  missionTitle: string;
  durationSec: number;
  tokenSummary: string;
  halted: boolean;
  squads: readonly {
    code: string;
    label: string;
    commander: { name: string; mark: MultiAgentBadgeMark; color: string };
    outcome: string;
    members: readonly {
      id: string;
      role: string;
      mark: MultiAgentBadgeMark;
      work: string;
      status: MultiAgentSubagentState;
    }[];
  }[];
}

const EXTERNAL_ORCHESTRATOR_RUN: ExternalOrchestratorRun = {
  missionTitle: "季度安全合规演练",
  durationSec: 8.6,
  tokenSummary: "21.4k",
  halted: false,
  squads: [
    {
      code: "sq-audit",
      label: "权限基线核验",
      commander: { name: "巡检主控", mark: "hex", color: "var(--ui-palette-blue)" },
      outcome: "42 项接口鉴权策略全部满足最小权限基线",
      members: [
        {
          id: "m1",
          role: "日志专员",
          mark: "pulse",
          work: "扫描过去 7 天高危接口调用记录",
          status: "done",
        },
        {
          id: "m2",
          role: "核验专员",
          mark: "prism",
          work: "比对生产环境与基线策略清单差异",
          status: "done",
        },
      ],
    },
    {
      code: "sq-drill",
      label: "容灾切换演练",
      commander: { name: "运营主控", mark: "compass", color: "var(--ui-palette-teal)" },
      outcome: "只读副本切换耗时 1.8 秒，零请求丢失",
      members: [
        {
          id: "m3",
          role: "前端专员",
          mark: "grid",
          work: "观测灰度节点首屏加载与降级提示",
          status: "working",
        },
        {
          id: "m4",
          role: "检索专员",
          mark: "orbit",
          work: "汇总各区域探针延迟与错误率报告",
          status: "queued",
        },
      ],
    },
  ],
};

function adaptOrchestratorRun(raw: ExternalOrchestratorRun): MultiAgentRunData {
  const total = raw.squads.reduce((sum, s) => sum + s.members.length, 0);
  const done = raw.squads.reduce(
    (sum, s) => sum + s.members.filter((m) => m.status === "done").length,
    0,
  );
  return {
    goal: raw.missionTitle,
    elapsed: `${raw.durationSec.toFixed(1)}s`,
    state: raw.halted ? "stopped" : undefined,
    stats: [
      { id: "done", label: "已完成", value: `${done}/${total}`, icon: "check" },
      { id: "tokens", label: "用量", value: raw.tokenSummary, icon: "tokens" },
    ],
    runs: raw.squads.map((sq) => ({
      id: sq.code,
      title: sq.label,
      lead: sq.commander,
      result: sq.outcome,
      subagents: sq.members.map((m) => ({
        id: m.id,
        agent: { id: m.id, name: m.role, mark: m.mark },
        task: m.work,
        state: m.status,
      })),
    })),
  };
}

export default function MultiAgentRunAdapterDemo() {
  const [halted, setHalted] = useState(false);
  const source: ExternalOrchestratorRun = { ...EXTERNAL_ORCHESTRATOR_RUN, halted };

  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col items-center gap-4 p-2">
      <Button size="sm" variant="outline" onClick={() => setHalted((prev) => !prev)}>
        {halted ? "恢复运行态负载" : "模拟外部中断信号"}
      </Button>
      <MultiAgentRun
        data={source}
        adapter={adaptOrchestratorRun}
        height={240}
        onStop={() => setHalted(true)}
        onRestart={() => setHalted(false)}
      />
    </div>
  );
}

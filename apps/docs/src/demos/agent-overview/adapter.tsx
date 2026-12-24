"use client";

import { AgentOverview, type AgentOverviewCardKey, type AgentOverviewData } from "@matt-ui/motion";
import { useState } from "react";
import { AGENT_OVERVIEW_SAMPLE_DATA } from "./data";

interface ExternalTelemetrySnapshot {
  agentName: string;
  env: string;
  base: AgentOverviewData;
}

const EXTERNAL_SNAPSHOT: ExternalTelemetrySnapshot = {
  agentName: "工单分拣智能体",
  env: "华东生产集群",
  base: AGENT_OVERVIEW_SAMPLE_DATA,
};

const CARD_NAMES: Record<AgentOverviewCardKey, string> = {
  toolCalls: "工具调用明细",
  timeSplit: "耗时分布明细",
  tokenBudget: "Token 预算策略",
  latencyRange: "响应延迟报表",
  runTransit: "迁移任务日志",
  runWindow: "定时调度计划",
};

const formatMinute = (totalMinutes: number): string => {
  const h = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const m = String(totalMinutes % 60).padStart(2, "0");
  return `${h}:${m}`;
};

const adaptSnapshot = (src: ExternalTelemetrySnapshot): AgentOverviewData => ({
  ...src.base,
  title: `${src.agentName} · ${src.env}`,
  subtitle: "经由 adapter 接入外部监控聚合快照，支持联动调整调度窗口与卡片下钻",
});

export default function AgentOverviewAdapterDemo() {
  const [windowSpan, setWindowSpan] = useState<[number, number]>([540, 600]);
  const [lastOpened, setLastOpened] = useState<string>("点击任意卡片右上角「打开」可触发下钻回调");

  return (
    <div className="mx-auto flex w-full max-w-[980px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary/60 px-3 py-2 text-xs text-muted-foreground">
        <span>{lastOpened}</span>
        <span className="font-medium text-foreground tabular-nums">
          当前窗口：{formatMinute(windowSpan[0])} – {formatMinute(windowSpan[1])}
        </span>
      </div>
      <AgentOverview
        data={EXTERNAL_SNAPSHOT}
        adapter={adaptSnapshot}
        windowValue={windowSpan}
        onWindowChange={setWindowSpan}
        onOpenCard={(card) => setLastOpened(`已触发下钻视图：${CARD_NAMES[card]}`)}
        label="智能体运行概览（外部数据适配）"
      />
    </div>
  );
}

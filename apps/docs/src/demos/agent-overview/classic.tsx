"use client";

import { AgentOverview } from "@matt-ui/motion";
import { AGENT_OVERVIEW_CLASSIC_DATA } from "./data";

export default function AgentOverviewClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[980px]">
      <AgentOverview
        surface="classic"
        title="检索与迁移智能体"
        subtitle="单智能体全维度遥测总览：含单次预算超限与延迟峰值预警"
        data={AGENT_OVERVIEW_CLASSIC_DATA}
        label="智能体运行概览（Classic 风格）"
      />
    </div>
  );
}

"use client";

/**
 * 示例：AiAgentPlan 紧凑内嵌形态（compact），展示带失败与跳过步骤的真实 C 端规划场景。
 */
import { AiAgentPlan, type AiPlanStep } from "@matt-ui/motion";

const LAUNCH_STEPS: AiPlanStep[] = [
  {
    id: "l1",
    title: "汇总周报核心指标与异常波动",
    tool: "metrics_read",
    duration: "0.3s",
    status: "completed",
  },
  {
    id: "l2",
    title: "对比近四周转化漏斗与留存曲线",
    tool: "funnel_diff",
    duration: "0.9s",
    status: "completed",
  },
  {
    id: "l3",
    title: "生成三页高层汇报提纲与图表建议",
    tool: "slides_draft",
    duration: "1.1s",
    status: "running",
  },
  { id: "l4", title: "同步草稿至团队共享空间", tool: "docs_publish", status: "pending" },
];

export default function AiAgentPlanCompactDemo() {
  return (
    <div className="w-full max-w-xl">
      <AiAgentPlan
        variant="compact"
        title="周度复盘汇报筹备"
        subtitle="Sonnet 4.5 · 自动编排"
        initialSteps={LAUNCH_STEPS}
      />
    </div>
  );
}

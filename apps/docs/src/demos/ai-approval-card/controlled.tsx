"use client";

import { AiApprovalCard, type AiApprovalDecision } from "@matt-ui/ui";
import { useState } from "react";
import { MIGRATION_OPTIONS } from "./data";

/** 受控：审批状态与授权策略由业务持有，提交期间显示加载并等待接口结果后再落定 */
export default function AiApprovalCardControlledDemo() {
  const [decision, setDecision] = useState<AiApprovalDecision>("pending");
  const [option, setOption] = useState(MIGRATION_OPTIONS[0]!.id);
  const [loading, setLoading] = useState(false);
  const submit = (next: AiApprovalDecision) => {
    if (next === "pending") {
      setDecision(next);
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setDecision(next);
    }, 800);
  };
  return (
    <AiApprovalCard
      className="w-full max-w-xl"
      title="生产环境 schema 变更审批"
      riskLevel="high"
      command="pnpm db:migrate --env production"
      options={MIGRATION_OPTIONS}
      option={option}
      onOptionChange={setOption}
      decision={decision}
      onDecisionChange={submit}
      loading={loading}
      labels={{ approve: "提交审批", reject: "驳回" }}
    />
  );
}

"use client";

import { AiChatWorkflowScreen, type AiChatWorkflowData } from "@matt-ui/screens";
import { RAW_AUTOMATION_DRAFT, type RawAutomationDraft } from "./data";

const adaptWorkflowDraft = (raw: RawAutomationDraft): AiChatWorkflowData => ({
  title: raw.flowName,
  subtitle: raw.summary,
  environment: "sandbox",
  messages: [
    {
      id: "adapt-m1",
      role: "assistant",
      content: "已从编排服务同步最新流程草稿，全部样例校验通过，可直接审批上线。",
    },
  ],
  nodes: raw.steps.map((step) => ({
    id: step.key,
    kind: step.kind,
    title: step.name,
    status: step.ok ? "passed" : "failed",
  })),
  sampleRows: raw.dryRuns.map((run) => ({
    id: run.id,
    label: run.caseName,
    inputSummary: run.input,
    status: run.ok ? "passed" : "failed",
    errorMessage: run.err,
  })),
});

export default function AiChatWorkflowScreenAdapterDemo() {
  return (
    <AiChatWorkflowScreen
      data={RAW_AUTOMATION_DRAFT}
      adapter={adaptWorkflowDraft}
      labels={{ approveProduction: "发布至正式环境" }}
    />
  );
}

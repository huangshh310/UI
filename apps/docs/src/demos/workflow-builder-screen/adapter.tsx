"use client";

import { WorkflowBuilderScreen, type WorkflowBuilderData } from "@matt-ui/screens";
import { RAW_FLOW_BLUEPRINT, type RawFlowBlueprint } from "./data";

const adaptFlowBlueprint = (raw: RawFlowBlueprint): WorkflowBuilderData => ({
  title: raw.blueprintTitle,
  subtitle: "通过 adapter 将外部拓扑蓝图映射为曲线画布",
  nodes: raw.nodes.map((node) => ({
    id: node.key,
    kind: node.category,
    name: node.label,
    x: 36 + node.col * 260,
    y: 120 + node.row * 130,
    estimatedMs: node.latency,
    params: [{ key: "stage", label: "阶段序号", value: String(node.col + 1) }],
  })),
  edges: raw.links.map((link, index) => ({
    id: `adapt-edge-${index + 1}`,
    sourceId: link.from,
    targetId: link.to,
    label: link.tag,
  })),
});

export default function WorkflowBuilderScreenAdapterDemo() {
  return (
    <WorkflowBuilderScreen
      data={RAW_FLOW_BLUEPRINT}
      adapter={adaptFlowBlueprint}
      labels={{ runWorkflow: "试跑当前编排" }}
    />
  );
}

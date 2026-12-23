"use client";

import { AgentHqScreen, type AgentHqScreenData } from "@matt-ui/screens";
import { RAW_COMMAND_BOARD_PAYLOAD, type RawCommandBoardPayload } from "./data";

const adaptCommandBoard = (raw: RawCommandBoardPayload): AgentHqScreenData => ({
  title: raw.centerTitle,
  subtitle: "通过 adapter 将自定义值守调度数据映射为三栏联动矩阵视图",
  agents: raw.activeUnits.map((unit) => ({
    id: unit.unitId,
    name: unit.label,
    role: "值守调度单元",
    status: "needs_review",
    currentActivity: unit.mission,
    projectIds: unit.streamIds,
    deliverableIds: unit.artifactIds,
    logs: [{ id: "log-raw-1", timestamp: "23:10:04", level: "info", message: unit.mission }],
  })),
  projects: raw.streams.map((stream) => ({
    id: stream.streamId,
    name: stream.title,
    summary: "夜间自动化值守工作流",
    stage: stream.phase,
    agentIds: raw.activeUnits
      .filter((unit) => unit.streamIds.includes(stream.streamId))
      .map((unit) => unit.unitId),
    deliverableIds: raw.outputs
      .filter((output) => output.streamId === stream.streamId)
      .map((output) => output.outputId),
    progressPercent: stream.pct,
  })),
  deliverables: raw.outputs.map((output) => ({
    id: output.outputId,
    title: output.name,
    summary: output.summary,
    typeLabel: "值守签批单",
    agentId: output.unitId,
    projectId: output.streamId,
    status: output.needsApproval ? "pending_sign_off" : "published",
    createdAtLabel: "23:12",
  })),
});

export default function AgentHqScreenAdapterDemo() {
  return (
    <AgentHqScreen
      data={RAW_COMMAND_BOARD_PAYLOAD}
      adapter={adaptCommandBoard}
      labels={{ signOffAction: "值班签批" }}
    />
  );
}

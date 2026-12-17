"use client";

import { HandoffSwimlanes, type SwimLane, type SwimTask } from "@matt-ui/ui";
import { Terminal } from "lucide-react";

const CLASSIC_LANES: SwimLane[] = [
  { id: "lead", name: "值班研发", kind: "person", role: "应急指挥" },
  { id: "triage", name: "诊断", kind: "agent", role: "日志定位", tone: "blue" },
  { id: "patch", name: "修复", kind: "agent", role: "补丁生成", tone: "orange" },
  {
    id: "ci",
    name: "CI 流水线",
    kind: "tool",
    role: "集成回归",
    logo: <Terminal className="size-3.5" />,
  },
];

const CLASSIC_TASKS: SwimTask[] = [
  { id: "s", lane: "lead", kind: "start", title: "触发告警", status: "done", after: [] },
  {
    id: "diag",
    lane: "triage",
    title: "定位超时链路",
    status: "done",
    duration: "24s",
    after: ["s"],
    detail: "发现连接池在高并发下未释放空闲连接。",
  },
  {
    id: "fix1",
    lane: "patch",
    title: "调整连接池上限",
    status: "failed",
    duration: "31s",
    after: ["diag"],
    detail: "首次补丁触发只读副本连接数告警，已自动回滚。",
  },
  {
    id: "fix2",
    lane: "patch",
    title: "增加空闲回收策略",
    status: "done",
    duration: "45s",
    after: ["fix1"],
    detail: "补充 30s 空闲超时回收与连接泄漏单测。",
  },
  {
    id: "verify",
    lane: "ci",
    title: "运行压力回归",
    status: "active",
    after: ["fix2"],
    detail: "正在压测集群执行 5,000 QPS 连接复用验证。",
  },
  { id: "e", lane: "lead", kind: "end", title: "恢复完成", status: "queued", after: ["verify"] },
];

export function HandoffSwimlanesClassic() {
  return (
    <HandoffSwimlanes
      title="生产超时故障自愈"
      surface="classic"
      lanes={CLASSIC_LANES}
      tasks={CLASSIC_TASKS}
    />
  );
}

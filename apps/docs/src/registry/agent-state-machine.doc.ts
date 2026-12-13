import { AgentStateMachineBasic } from "@/demos/agent-state-machine/basic";
import { AgentStateMachineApproval } from "@/demos/agent-state-machine/approval";
import type { ComponentDoc } from "./registry.types";

export const AGENT_STATE_MACHINE_DOC: ComponentDoc = {
  slug: "agent-state-machine",
  name: "AgentStateMachine",
  category: "ai",
  registryName: "agent-state-machine",
  createdAt: "2026-12-13",
  description: "查看智能体当前所处的状态、各阶段停留时间和转换次数。在等待状态中批准或拒绝请求。",
  dependencies: ["@base-ui/react", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { AgentStateMachine, type MachineState, type MachineTransition } from "@/components/ui/agent-state-machine";

const states: MachineState[] = [
  { id: "plan", label: "制定计划", visits: 1, time: 3000 },
  { id: "run", label: "执行任务", visits: 2, time: 12000 },
  { id: "done", label: "完成", kind: "final" },
];
const transitions: MachineTransition[] = [
  { from: "plan", to: "run", label: "开始", count: 1 },
  { from: "run", to: "run", label: "重试", count: 1 },
  { from: "run", to: "done", label: "验证通过" },
];

export function Demo() {
  return <AgentStateMachine title="发布任务" states={states} transitions={transitions} current="run" />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "智能体运行回放",
      description:
        "点击状态查看工具和后续路径，点击连线上的次数查看转出占比。回放模拟审批通过，可暂停查看。",
      file: "agent-state-machine/basic.tsx",
      Demo: AgentStateMachineBasic,
    },
    {
      slug: "approval",
      name: "人工审批",
      description: "打开等待审批节点，选择批准或拒绝。重置后可尝试另一条路径。",
      file: "agent-state-machine/approval.tsx",
      Demo: AgentStateMachineApproval,
      directory: false,
    },
  ],
  api: [
    {
      name: "states",
      type: "readonly MachineState[]",
      defaultValue: "必填",
      description:
        "每项提供唯一 id 和 label，第一项为起点。可设置 description、color 和工具列表 tools（name、logo）。",
    },
    {
      name: "kind",
      type: '"normal" | "waiting" | "error" | "final"',
      defaultValue: "normal",
      description: "状态类型，分别表示常规、等待、错误和结束。",
    },
    {
      name: "visits / time",
      type: "number / number",
      defaultValue: "无",
      description: "累计进入次数和停留毫秒数。由调用方随运行进度更新。",
    },
    {
      name: "col / row",
      type: "number / number",
      defaultValue: "自动",
      description: "从 0 开始的列号和行号。分支较多时可手动排列以减少连线交叉。",
    },
    {
      name: "transitions",
      type: "readonly MachineTransition[]",
      defaultValue: "必填",
      description:
        "每条路径包含 from、to、label，可附加 id、count 和 detail。起点与终点相同表示重试。",
    },
    {
      name: "current",
      type: "string",
      defaultValue: "无",
      description: "当前状态的 id。改变时沿对应路径显示移动光点。",
    },
    {
      name: "agent / title",
      type: "{ id?, name, model?, logo? } / string",
      defaultValue: "无",
      description: "页头显示智能体和模型。title 可替换智能体名称。",
    },
    {
      name: "onApprove / onReject",
      type: "(state: MachineState) => void",
      defaultValue: "无",
      description: "当前状态为 waiting 时提供相应操作，执行后关闭详情。",
    },
    {
      name: "onSelect",
      type: "({ state } | { transition } | null) => void",
      defaultValue: "无",
      description: "打开详情返回对应数据，关闭时返回 null。",
    },
    {
      name: "formatTime",
      type: "(ms: number) => string",
      defaultValue: "分、秒",
      description: "自定义状态停留时长格式。",
    },
  ],
  accessibility: [
    "Tab 逐个访问状态和转换次数。Enter 或空格打开详情，Escape 关闭并返回触发按钮。",
    "键盘打开等待状态后优先聚焦批准按钮。当前状态变化通过实时区域播报。",
    "减少动态效果模式下关闭流光和入场动画。",
  ],
};

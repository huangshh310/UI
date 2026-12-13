import { AgentSteeringBasic } from "@/demos/agent-steering/basic";
import { AgentSteeringManual } from "@/demos/agent-steering/manual";
import type { ComponentDoc } from "./registry.types";

export const AGENT_STEERING_DOC: ComponentDoc = {
  slug: "agent-steering",
  name: "AgentSteering",
  category: "ai",
  registryName: "agent-steering",
  createdAt: "2026-12-13",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "在智能体执行计划时追加指令。可以排到下一步，也可以立即应用到当前步骤，保留每条指令的采纳记录。",
  usage: `import { useState } from "react";
import { AgentSteering, type SteerNote, type SteerStep } from "@/components/ui/agent-steering";

export function Demo() {
  const [queue, setQueue] = useState<SteerNote[]>([]);
  const [notes, setNotes] = useState<SteerNote[]>([]);
  const steps: SteerStep[] = [
    { id: "plan", title: "整理数据", status: "active", notes },
    { id: "report", title: "撰写报告" },
  ];
  function remove(id: string) {
    setQueue(items => items.filter(n => n.id !== id));
  }
  return <AgentSteering title="准备周报" steps={steps} queue={queue}
    onQueue={text => setQueue([...queue, { id: crypto.randomUUID(), text }])}
    onRemove={remove}
    onInterrupt={(text, id) => {
      if (id) remove(id);
      setNotes([...notes, { id: id ?? crypto.randomUUID(), text, picked: "now" }]);
    }} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "运行中调整迁移计划",
      description:
        "回放依次展示下一步采纳、立即执行。手动输入后停止自动添加指令，暂停时仍可编辑队列。",
      file: "agent-steering/basic.tsx",
      Demo: AgentSteeringBasic,
    },
    {
      slug: "manual",
      name: "手动推进与预填指令",
      description: "编辑预填的草稿并发送，点击进入下一步，观察队列中的指令移入计划。",
      file: "agent-steering/manual.tsx",
      Demo: AgentSteeringManual,
      directory: false,
    },
  ],
  api: [
    {
      name: "title / agent",
      type: "string / string",
      defaultValue: "标题必填",
      description: "当前任务与执行任务的智能体名称。",
    },
    {
      name: "steps",
      type: "readonly SteerStep[]",
      defaultValue: "必填",
      description:
        "每个步骤包含 id、title，可指定 status（done、active、pending）、startedAt、duration（毫秒数或显示文本）和 notes。",
    },
    {
      name: "queue",
      type: "readonly SteerNote[]",
      defaultValue: "空",
      description:
        "每项包含唯一 id、text。采纳时从队列移除，以同一 id 写入目标步骤的 notes，picked 设为 next 或 now。",
    },
    {
      name: "status",
      type: '"running" | "paused" | "done"',
      defaultValue: "running",
      description: "暂停时停止计时，结束后收起输入框、保留未采用的指令。",
    },
    {
      name: "startedAt",
      type: "number | Date",
      defaultValue: "无",
      description: "任务开始时间，数字使用毫秒时间戳。恢复时由业务侧调整时间戳以扣除暂停时长。",
    },
    {
      name: "onQueue",
      type: "(text: string) => void",
      defaultValue: "无",
      description: "将指令加入下一步。",
    },
    {
      name: "onInterrupt",
      type: "(text: string, queuedId?: string) => void",
      defaultValue: "无",
      description: "立即应用到当前步骤。来自队列时携带原指令 ID。",
    },
    {
      name: "onRemove",
      type: "(id: string) => void",
      defaultValue: "无",
      description: "移除等待中的指令。",
    },
    {
      name: "onPause / onResume",
      type: "() => void",
      defaultValue: "无",
      description: "请求暂停或恢复任务。",
    },
    {
      name: "draft / onDraftChange",
      type: "string / (text: string) => void",
      defaultValue: "非受控",
      description: "控制草稿内容，可用于预填指令。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "补充执行指令…",
      description: "输入框为空时的提示。",
    },
  ],
  accessibility: [
    "Enter 排队，Ctrl 或 Command 加 Enter 立即执行，Shift 加 Enter 换行，Escape 清空草稿。",
    "当前步骤通过 aria-current 标识。指令排队和采纳后通过实时区域播报。",
    "开启减少动态效果时关闭旋转、扫光和跨步骤位移动画。",
  ],
};

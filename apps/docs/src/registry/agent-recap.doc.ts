import { AgentRecapBasic } from "@/demos/agent-recap/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_RECAP_DOC: ComponentDoc = {
  slug: "agent-recap",
  name: "AgentRecap",
  description:
    "回放离线期间的智能体活动，按待处理、失败和已完成分栏查看任务，可直接审批、重试或撤销。",
  category: "ai",
  registryName: "agent-recap",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { AgentRecap, type RecapEvent } from "@/components/ui/agent-recap";

const events: RecapEvent[] = [
  { id: "refund", kind: "needs", at: "2026-12-13T02:14", title: "退款申请", action: "批准", doneLabel: "已批准" },
  { id: "sync", kind: "failed", at: "2026-12-13T03:02", title: "同步联系人", detail: "令牌已过期" },
  { id: "tickets", kind: "done", at: "2026-12-12T19:05", title: "回复工单", count: 38 },
];

export function Demo() {
  return <AgentRecap events={events} since="2026-12-12T18:40" until="2026-12-13T08:10" />;
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "夜间任务回顾",
      description:
        "悬停或聚焦卡片，在曲线上定位事件。查看退款详情、批准申请或重试同步后，卡片留在原位，顶部统计随之更新。",
      file: "agent-recap/basic.tsx",
      Demo: AgentRecapBasic,
    },
  ],
  api: [
    {
      name: "events",
      type: "readonly RecapEvent[]",
      defaultValue: "必填",
      description:
        "每项包含唯一 id、时间 at、类型 kind（needs、failed、done）和标题 title，可传 detail、logo、count、action 和 doneLabel。按时间升序排列。",
    },
    {
      name: "since / until",
      type: "Date | string | number",
      defaultValue: "必填 / 打开时刻",
      description: "回顾区间的起止时间，包含两个端点。数字按毫秒时间戳处理。",
    },
    {
      name: "onAction",
      type: "(event, action) => void | Promise",
      defaultValue: "无",
      description:
        "查看触发 review，主操作触发 primary。等待期间锁定当前卡片，操作失败时保留原状态。",
    },
    {
      name: "onUndo / onRedo",
      type: "(event) => void | Promise",
      defaultValue: "无",
      description: "撤销主操作后恢复原按钮。智能体已完成的任务撤销后可以重做。",
    },
    {
      name: "limit",
      type: "number",
      defaultValue: "3",
      description: "每栏最多显示的卡片数。计数与曲线包含区间内的全部任务，批量任务计作一项。",
    },
    {
      name: "replay",
      type: "number",
      defaultValue: "1800",
      description: "初次回放的毫秒数。设为 0 直接显示全部内容。",
    },
    {
      name: "title / locale",
      type: "string",
      defaultValue: "你离开期间 / zh-CN",
      description: "面板标题和用于格式化时间、数量的区域设置。",
    },
  ],
  accessibility: [
    "使用 Tab 依次聚焦操作，按 Enter 或空格执行。主操作完成后焦点保留在撤销按钮上。",
    "按钮名称包含任务标题，操作结果由实时区域播报。曲线仅作视觉提示，任务卡提供对应时间和内容。",
    "系统开启减少动态效果时跳过回放。面板宽度小于 640px 时按单列排列。",
  ],
};

import { AgentTimeSplitBasic } from "@/demos/agent-time-split/basic";
import { AgentTimeSplitCompact } from "@/demos/agent-time-split/compact";
import type { ComponentDoc } from "./registry.types";

export const AGENT_TIME_SPLIT_DOC: ComponentDoc = {
  slug: "agent-time-split",
  name: "AgentTimeSplit",
  description: "用分段刻度展示智能体的总耗时、各项时长和占比。悬停或聚焦一项时，高亮对应刻度。",
  category: "ai",
  registryName: "agent-time-split",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { AgentTimeSplit } from "@/components/ui/agent-time-split";

export function Demo() {
  return (
    <AgentTimeSplit
      title="客服智能体本周耗时"
      live
      slices={[
        { id: "work", label: "执行任务", ms: 88080000 },
        { id: "tools", label: "工具调用", ms: 22320000 },
        { id: "wait", label: "等待确认", ms: 38460000 },
        { id: "idle", label: "空闲", ms: 13140000 },
      ]}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "本周耗时",
      description: "模拟智能体更新耗时。打开统计详情时暂停更新，收起后继续。",
      file: "agent-time-split/basic.tsx",
      Demo: AgentTimeSplitBasic,
    },
    {
      slug: "compact",
      name: "紧凑布局",
      description: "自定义图标、颜色、刻度数量和时间格式。重试仅用时两秒，仍保留一根刻度。",
      file: "agent-time-split/compact.tsx",
      Demo: AgentTimeSplitCompact,
      directory: false,
    },
  ],
  api: [
    {
      name: "slices",
      type: "readonly TimeSlice[]",
      defaultValue: "必填",
      description:
        "按展示顺序传入唯一 id、label、耗时 ms 和可选的 CSS 颜色 color。负数与非有限值按零处理。",
    },
    {
      name: "ticks",
      type: "number",
      defaultValue: "60",
      description: "刻度数限制在 12 至 160。非零分段较多时自动增加刻度，最多 160 根。",
    },
    {
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description: "让第一段的最后一根刻度闪烁。实际耗时由调用方更新。",
    },
    { name: "title", type: "string", defaultValue: "Agent Time Split", description: "卡片标题。" },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "秒表",
      description: "标题前的图标，传 null 隐藏。",
    },
    {
      name: "actionLabel / onAction",
      type: "string / () => void",
      defaultValue: "打开 / 无",
      description: "传入 onAction 时显示右上角按钮。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "自动",
      description: "统一格式化合计和各项耗时。",
    },
  ],
  accessibility: [
    "Tab 可逐项聚焦，读屏器会播报名称、时长和百分比。",
    "卡片宽度不足 420 像素时，名称移到每项占比旁。",
    "开启减少动态效果后，刻度静态显示。",
  ],
};

import { Check, Clock3, AlertCircle } from "lucide-react";
export const graphStates = {
  working: { text: "运行中", tone: "text-(--graph-blue)", icon: null },
  idle: { text: "空闲", tone: "text-muted-foreground", icon: null },
  waiting: { text: "待确认", tone: "text-warning", icon: Clock3 },
  error: { text: "失败", tone: "text-destructive", icon: AlertCircle },
  done: { text: "已完成", tone: "text-success", icon: Check },
};
export const graphKinds = { agent: "智能体", tool: "工具", user: "用户" };
export const graphButton =
  "m-0 inline-flex cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-transparent p-0 font-[inherit] text-inherit outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const graphTile =
  "flex shrink-0 items-center justify-center rounded-lg bg-card text-card-foreground shadow-sm ring-1 ring-border";
export const graphLegend = [
  ["调用", "text-(--graph-blue)"],
  ["响应", "text-success"],
  ["待确认", "text-warning"],
  ["失败", "text-destructive"],
] as const;
export const graphRoot =
  "mx-auto w-full min-w-0 max-w-[756px] font-sans text-xs leading-4 text-foreground [--graph-blue:oklch(from_var(--ui-info,var(--primary))_l_c_250)] [&_*]:box-border";

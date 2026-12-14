import { CriticalPathBasic } from "@/demos/critical-path/basic";
import type { ComponentDoc } from "./registry.types";

export const CRITICAL_PATH_DOC: ComponentDoc = {
  slug: "critical-path",
  name: "Critical Path",
  category: "ai",
  description:
    "按智能体泳道查看决定总耗时的任务链。拖动任务条右端调整耗时，或上下拖动任务更换执行者，比较运行结束时间。",
  registryName: "critical-path",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage: `import { CriticalPath, type CriticalSpan } from "@/components/ui/critical-path";

const lanes = [
  { id: "dev", name: "开发" },
  { id: "qa", name: "测试" },
];
const spans: CriticalSpan[] = [
  { id: "fix", lane: "dev", name: "修复", kind: "llm", duration: 12000 },
  { id: "test", lane: "qa", name: "回归测试", kind: "tool", duration: 18000, deps: ["fix"] },
  { id: "docs", lane: "dev", name: "变更记录", kind: "llm", duration: 16000, deps: ["fix"] },
];

export function Release() {
  return <CriticalPath title="版本发布" lanes={lanes} spans={spans} />;
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "版本发布的关键路径",
      description:
        "选中 translate 后按四次 Shift + ←，将翻译时间从 22 秒缩短至 20 秒。此时审核需要等待测试，整体提前 1.6 秒完成。",
      file: "critical-path/basic.tsx",
      Demo: CriticalPathBasic,
    },
  ],
  api: [
    {
      name: "lanes",
      type: "CriticalLane[]",
      defaultValue: "必填",
      description: "按显示顺序提供泳道 id、name，可指定 model、logo、color 和 person。",
    },
    {
      name: "spans",
      type: "CriticalSpan[]",
      defaultValue: "必填",
      description:
        "任务包含 id、name、lane、kind（llm、tool 或 agent）和毫秒耗时 duration。可附加 logo、detail、failed。",
    },
    {
      name: "spans[].deps / start",
      type: "string[] / number",
      defaultValue: "[] / 最早可用时间",
      description:
        "前置任务 ID 和实际开始毫秒数。同一泳道串行执行，调整后保留任务就绪至实际开始间的等待。",
    },
    { name: "title", type: "string", defaultValue: "Agent run", description: "运行名称。" },
    { name: "step", type: "number", defaultValue: "500", description: "键盘每次调整的毫秒数。" },
    {
      name: "hint",
      type: "ReactNode",
      defaultValue: "拖动提示",
      description: "首次编辑前的操作提示，传 false 隐藏。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "分、秒",
      description: "自定义时间轴与详情中的时长格式。",
    },
    {
      name: "onChange",
      type: "(whatIf: CriticalWhatIf) => void",
      defaultValue: "-",
      description:
        "编辑完成或复位后返回变更的 durations、lanes、当前结束时间 end、原始结束时间 baseEnd 和关键任务 ID 数组 critical。",
    },
  ],
  accessibility: [
    "Tab 进入时间轴，左右键切换同泳道任务，上下键切换相邻泳道，Home 和 End 定位首尾任务。",
    "Enter 或空格切换任务详情，Escape 关闭。Shift 加左右键调整耗时，Alt 加上下键移动任务，R 复位。",
    "读屏软件会播报结束时间变化与关键任务。减少动态效果时直接更新位置。",
  ],
};

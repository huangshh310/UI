import ProgressTrackerBasicDemo from "@/demos/progress-tracker/basic";
import type { ComponentDoc } from "./registry.types";

export const PROGRESS_TRACKER_DOC: ComponentDoc = {
  slug: "progress-tracker",
  name: "Progress Tracker",
  description:
    "上手清单：蓝色进度条随勾选推进，对勾以 SVG stroke-dashoffset 描边动画画出、完成行画出删除线；全部完成时进度条与勾选变绿并出现庆祝徽章，支持 autoPlay 自动播放。",
  category: "ai",
  registryName: "progress-tracker",
  dependencies: ["class-variance-authority", "lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { ProgressTracker } from "@/components/ui/progress-tracker";

export function Example() {
  return (
    <ProgressTracker
      title="快速上手"
      autoPlay
      steps={[
        { id: "tools", label: "连接你的工具", hint: "2 min", done: true },
        { id: "notify", label: "开启通知", hint: "1 min" },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "五步上手清单（自动播放）",
      description:
        "前两项预置完成；autoPlay 每 1.4 秒完成一项，对勾逐个描边画出、进度条步进，全部完成后进度条变绿并出现「全部完成」徽章，点击任意行可手动切换。",
      file: "progress-tracker/basic.tsx",
      Demo: ProgressTrackerBasicDemo,
    },
  ],
  api: [
    {
      name: "steps",
      type: "ProgressTrackerStep[]",
      defaultValue: "必填",
      description: "步骤数组，含 id、label、description、hint 与初始 done",
    },
    { name: "title", type: "string", defaultValue: '"上手进度"', description: "面板标题" },
    { name: "description", type: "string", defaultValue: "—", description: "标题下方说明" },
    {
      name: "autoPlay",
      type: "boolean",
      defaultValue: "false",
      description: "是否按 intervalMs 自动完成未勾选步骤",
    },
    {
      name: "intervalMs",
      type: "number",
      defaultValue: "900",
      description: "自动推进间隔，最小 200ms",
    },
    {
      name: "onToggle",
      type: "(id: string, done: boolean) => void",
      defaultValue: "—",
      description: "点击步骤切换完成态时触发",
    },
    {
      name: "onComplete",
      type: "() => void",
      defaultValue: "—",
      description: "全部步骤完成时触发一次；取消勾选后可再次触发",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名" },
  ],
  accessibility: [
    "进度条使用 role=progressbar 与 aria-valuenow/valuemin/valuemax，并提供「n / m 已完成」的 valuetext。",
    "每个步骤是原生 button 并使用 aria-pressed 表达完成状态，点击可切换完成与未完成。",
    "勾选路径使用 pathLength 绘制，prefers-reduced-motion 下取消描边、删除线与进度条过渡。",
    "完成态不只依赖颜色：勾选图形、删除线与灰色文字同时存在；全部完成时出现文字徽章。",
  ],
};

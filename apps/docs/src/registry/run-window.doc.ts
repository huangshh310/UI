import { RunWindowBasic } from "@/demos/run-window/basic";
import { RunWindowClassic } from "@/demos/run-window/classic";
import type { ComponentDoc } from "./registry.types";

export const RUN_WINDOW_DOC: ComponentDoc = {
  slug: "run-window",
  name: "Run Window",
  category: "ai",
  registryName: "run-window",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "以刻度时间轴标尺展示 AI Agent 计划任务的执行时间窗口，支持拖拽平移、左右手柄缩放、方向键步进微调以及当前时刻指针与三态阶段反馈。",
  usage: `import { RunWindow } from "@/components/ui/run-window";
import { useState } from "react";

export function Demo() {
  const [span, setSpan] = useState<[number, number]>([660, 810]);
  return (
    <RunWindow
      title="备份窗口"
      label="增量快照同步"
      agent={{ id: "scheduler", name: "调度代理" }}
      range={[540, 1020]}
      start={span[0]}
      end={span[1]}
      now={735}
      step={15}
      onChange={(s, e) => setSpan([s, e])}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 可拖拽与键盘微调的运行窗口",
      description:
        "支持拖动色块整体平移、拖动左右边缘手柄缩放起止时间，以及通过左右方向键和 Home/End 键按步长微调；当前时间线将窗口切分为已执行区与剩余区。",
      file: "run-window/basic.tsx",
      Demo: RunWindowBasic,
    },
    {
      slug: "classic",
      name: "Classic · 外托盘卡片与阶段切换",
      description:
        "采用浅灰外托盘包裹内嵌标尺的 Classic 外观；点击右上角按钮可依次预览「即将开始 / 运行中 / 已完成」三种时间线状态。",
      file: "run-window/classic.tsx",
      Demo: RunWindowClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "range",
      type: "readonly [number, number]",
      defaultValue: "必填",
      description:
        "标尺可视起止时间（单位：自当日 00:00 起的分钟数，如 [540, 1020] 表示 09:00–17:00）。",
    },
    {
      name: "start / end",
      type: "number / number",
      defaultValue: "必填",
      description: "运行窗口的起始与结束分钟数，组件内部按步长与范围边界自动钳制。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "必填",
      description: "当前时刻分钟数，决定纵向现在标线位置以及 upcoming / active / done 阶段。",
    },
    {
      name: "onChange",
      type: "(start: number, end: number) => void",
      defaultValue: "undefined",
      description: "拖拽平移、拖动边缘手柄或键盘微调后回调新起止分钟；未传入时窗口为只读态。",
    },
    {
      name: "step",
      type: "number",
      defaultValue: "5",
      description: "拖拽与方向键调整的分钟步长，同时作为最短窗口时长。",
    },
    {
      name: "agent",
      type: "{ id: string; name: string }",
      defaultValue: "必填",
      description: "执行代理标识（id 生成确定性像素点阵微标，name 显示在色块内部及无障碍文本中）。",
    },
    {
      name: "label / title / icon / actionLabel / onAction",
      type: "string / string / ReactNode / string / () => void",
      defaultValue: '"任务窗口" / "运行窗口" / Calendar / "查看"',
      description: "底部任务摘要、顶栏标题、自定义图标与可选右上角动作按钮。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择一体卡片（clean）或外托盘嵌套面板（classic）外观。",
    },
  ],
  accessibility: [
    "窗口主体及左右边界手柄在提供 onChange 时渲染为原生可聚焦交互控件，支持 ArrowLeft / ArrowRight / Home / End 键盘调整。",
    "所有时间标尺文本使用 tabular-nums 对齐，窄窗口自动合并起止标签避免重叠，无障碍名称保留完整时间段与代理信息。",
    "遵循 prefers-reduced-motion：减弱动态效果时关闭运行中脉冲动画。",
  ],
};

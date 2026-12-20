import type { ComponentDoc } from "./registry.types";

export const RUN_WINDOW_DOC: ComponentDoc = {
  slug: "run-window",
  name: "Run Window",
  category: "ai",
  registryName: "run-window",
  createdAt: "2026-12-20",
  description:
    "以刻度时间轴标尺展示 AI Agent 计划任务的执行时间窗口，支持受控/非受控窗口值、拖拽平移、左右手柄缩放、方向键步进微调、禁用/只读/错误提示，以及当前时刻指针与三态阶段反馈；文案与时间格式可覆盖。",
  usage: `import { RunWindow } from "@/components/ui/run-window";
import { useState } from "react";

export function Demo() {
  const [span, setSpan] = useState<readonly [number, number]>([660, 810]);
  return (
    <RunWindow
      title="备份窗口"
      label="增量快照同步"
      agent={{ id: "scheduler", name: "调度代理" }}
      range={[540, 1020]}
      value={span}
      now={735}
      step={15}
      error={span[1] > 960 ? "窗口不能晚于 16:00 结束" : undefined}
      formatSpan={(minutes) => \`\${minutes} 分钟\`}
      labels={{ action: "查看日志" }}
      onValueChange={setSpan}
      onAction={() => openRunLog("scheduler")}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 可拖拽与键盘微调的运行窗口",
      description:
        "受控窗口值：拖动色块整体平移、拖动左右边缘手柄缩放起止时间，或用左右方向键按步长微调（Shift 加速 30 分钟）；当前时间线将窗口切分为已执行区与剩余区。",
      file: "run-window/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 外托盘卡片与阶段切换",
      description:
        "非受控 defaultValue 与 Classic 外托盘外观；点击右上角按钮可依次预览「即将开始 / 运行中 / 已完成」三种时间线状态。",
      file: "run-window/classic.tsx",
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
      name: "value",
      type: "readonly [number, number]",
      defaultValue: "—",
      description: "受控的窗口起止分钟数，组件内部按步长与范围边界自动钳制。",
    },
    {
      name: "defaultValue",
      type: "readonly [number, number]",
      defaultValue: "range",
      description: "非受控的初始窗口。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "必填",
      description: "当前时刻分钟数，决定纵向现在标线位置以及 upcoming / active / done 阶段。",
    },
    {
      name: "step",
      type: "number",
      defaultValue: "5",
      description: "拖拽与方向键调整的分钟步长，同时作为最短窗口时长。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用调整并降低不透明度。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读展示窗口，不渲染缩放手柄。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误提示：窗口标记 aria-invalid，并在底部以 role=alert 展示。",
    },
    {
      name: "agent",
      type: "{ id: string; name: string }",
      defaultValue: "必填",
      description: "执行代理标识（id 生成确定性像素点阵微标，name 显示在色块内部及无障碍文本中）。",
    },
    {
      name: "label",
      type: "ReactNode",
      defaultValue: "labels.task",
      description: "底部任务摘要。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "顶栏标题。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "Calendar",
      description: "顶栏自定义图标。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择一体卡片（clean）或外托盘嵌套面板（classic）外观。",
    },
    {
      name: "formatTime",
      type: "(minutes: number) => string",
      defaultValue: '"HH:mm"',
      description: "覆盖标尺与无障碍名称中的时刻格式。",
    },
    {
      name: "formatSpan",
      type: "(minutes: number) => string",
      defaultValue: '"1 小时 30 分"',
      description: "覆盖底部时长与倒计时格式。",
    },
    {
      name: "labels",
      type: "Partial<RunWindowLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖默认标题、任务名、动作按钮、阶段提示与手柄无障碍名称。",
    },
    {
      name: "onValueChange",
      type: "(value: [number, number]) => void",
      defaultValue: "—",
      description: "拖拽平移、拖动边缘手柄或键盘微调后回调新起止分钟。",
    },
    {
      name: "onAction",
      type: "() => void",
      defaultValue: "—",
      description: "点击右上角动作按钮时触发；未提供时不渲染按钮。",
    },
  ],
  accessibility: [
    "窗口主体及左右边界手柄为原生可聚焦按钮，支持 ArrowLeft / ArrowRight（Shift 加速）键盘调整；disabled 与 readOnly 时不可调整，error 以 aria-invalid 与 role=alert 传达。",
    "所有时间标尺文本使用 tabular-nums 对齐，窄窗口自动合并起止标签避免重叠，无障碍名称保留完整时间段与代理信息。",
    "遵循 prefers-reduced-motion：减弱动态效果时关闭运行中脉冲动画。",
  ],
};

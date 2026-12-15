/**
 * FlowBuilder 的文档数据：示例清单、API 表格与可访问性说明。
 */
import { FlowBuilderBasic } from "@/demos/flow-builder/basic";
import { FlowBuilderEmpty } from "@/demos/flow-builder/empty";
import type { ComponentDoc } from "./registry.types";

export const FLOW_BUILDER_DOC: ComponentDoc = {
  slug: "flow-builder",
  name: "Flow Builder",
  description:
    "自上而下的自动化流程，就地搭建：每条线上的 + 添加步骤，If / else 分叉出命名路径，测试运行让光点沿线流动并逐步点亮。",
  category: "ai",
  registryName: "flow-builder",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { FlowBuilder, type FlowStep, type FlowStatusMap } from "@/components/ui/flow-builder";

const steps: FlowStep[] = [
  { id: "signup", kind: "trigger", title: "New signup", detail: "Signup form", icon: "form" },
  { id: "research", kind: "agent", title: "Research the company", detail: "Claude · web search" },
  { id: "welcome", kind: "action", title: "Send welcome email", detail: "Gmail", icon: "mail",
    note: "A personal welcome, written from the research" },
];

export function Automation({ status, run }: { status: FlowStatusMap; run: () => void }) {
  return (
    <FlowBuilder
      name="Onboard new signups"
      steps={steps}
      status={status}
      onRun={run}
      onSelect={(id) => openInspector(id)}
    />
  );
}`,
  createdAt: "2026-12-15",
  specimens: [
    {
      slug: "flow-builder-basic",
      name: "新用户入驻自动化",
      description:
        "示例进入视口后自动演示一次，画布跟随运行步骤，Enterprise 路径整体跳过。Stop 可中断复位，Run test 可重放编辑后的流程。开启减少动态效果时仅手动运行。",
      file: "flow-builder/basic.tsx",
      Demo: FlowBuilderBasic,
    },
    {
      slug: "flow-builder-empty",
      name: "从空流程开始",
      description:
        "空态显示 Add a trigger；自定义触发器与「+」菜单模板，If / else 模板自带命名路径。",
      file: "flow-builder/empty.tsx",
      Demo: FlowBuilderEmpty,
    },
  ],
  api: [
    {
      name: "name",
      type: "string",
      defaultValue: '"Untitled workflow"',
      description: "工作流名称，显示在头部。",
    },
    {
      name: "steps / defaultSteps / onStepsChange",
      type: "FlowStep[]",
      defaultValue: "[]",
      description:
        "受控或非受控的流程，第一步是触发器。步骤为 { id, kind, title, detail?, note?, icon?, paths? }；note 是运行时闪烁的那行说明。每次添加、移动、删除后回调。",
    },
    {
      name: "kind",
      type: '"trigger" | "action" | "agent" | "branch" | "wait"',
      defaultValue: "必填",
      description: "步骤类别；agent 步骤显示像素点阵标记，branch 步骤并排画出各路径。",
    },
    {
      name: "icon",
      type: '"webhook" | "schedule" | "form" | "mail" | "message" | "slack" | "database" | "http" | "wait" | "branch" | "user" | "task" | "flash"',
      defaultValue: '"flash"',
      description: "步骤图标块里的图形。",
    },
    {
      name: "templates",
      type: "FlowTemplate[]",
      defaultValue: "内置七项",
      description: "「+」菜单提供的模板；paths 命名新 If / else 的路径。",
    },
    {
      name: "triggers",
      type: "FlowTemplate[]",
      defaultValue: "内置三项",
      description: "流程为空时 Add a trigger 提供的模板。",
    },
    {
      name: "status",
      type: 'Record<string, "idle" | "running" | "done" | "failed" | "skipped">',
      defaultValue: "undefined",
      description:
        "测试运行状态，按步骤 id 索引；路径 id 设为 skipped 时整条路径淡出。每步耗时由组件从状态变化自动测量。",
    },
    {
      name: "selected / defaultSelected / onSelect",
      type: "string | null",
      defaultValue: "null",
      description: "受控或非受控的选中步骤；用 onSelect 打开自己的检查器。",
    },
    {
      name: "onRun / onStop",
      type: "() => void",
      defaultValue: "-",
      description: "Run test 与运行中的 Stop；Run test 需要 onRun 且至少两个步骤。",
    },
    {
      name: "height",
      type: "number",
      defaultValue: "420",
      description:
        "画布高度（px），支持双向滚动和拖拽平移。运行步骤离开可视范围时只滚动画布，不移动页面焦点。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "-",
      description: "根节点额外类名；组件无自己的背景，直接坐在宿主页面之上。",
    },
  ],
  accessibility: [
    "每个步骤是 aria-pressed 切换按钮，状态（Running / Passed / Failed / Skipped）经 aria-describedby 一并读出。",
    "选中步骤后，点击卡片右上角的垃圾桶删除，或按 Tab 后按 Enter。删除分支会保留第一条路径并移除其余路径，可用 Undo 恢复。测试运行时暂停删除。",
    "每个「+」按位置命名：Add a step after Research the company、Add a step at the start of Self-serve。",
    "「+」菜单是真菜单：打开即聚焦首项，方向键移动，Esc 关闭并把焦点还给「+」。",
    "键盘：Tab 遍历步骤与「+」；↑/↓/Home/End 按阅读顺序移动（进入路径）；Alt+↑/↓ 在同序列内排序；Backspace 删除并把焦点交给前一步；Cmd/Ctrl+Z 撤销；Esc 清除选中。",
    "添加、删除、撤销与运行汇总在礼貌 live region 播报。",
    "运行光点、note 流光与入场动画均遵循 prefers-reduced-motion: reduce；时长使用 --ui-duration-* Token，焦点环使用 ring Token。",
  ],
};

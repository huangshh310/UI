/**
 * FlowBuilder 的文档数据：示例清单、API 表格与可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const FLOW_BUILDER_DOC: ComponentDoc = {
  slug: "flow-builder",
  name: "Flow Builder",
  description:
    "自上而下的自动化流程，就地搭建：每条线上的 + 添加步骤，If / else 分叉出命名路径，测试运行让光点沿线流动并逐步点亮。",
  category: "ai",
  registryName: "flow-builder",
  usage: `import {
  FlowBuilder,
  type FlowStep,
  type FlowStatusMap,
  type FlowTemplate,
} from "@/components/ui/flow-builder";

const steps: FlowStep[] = [
  { id: "signup", kind: "trigger", title: "New signup", detail: "Signup form", icon: "form" },
  { id: "research", kind: "agent", title: "Research the company", detail: "Claude · web search" },
  { id: "welcome", kind: "action", title: "Send welcome email", detail: "Gmail", icon: "mail",
    note: "A personal welcome, written from the research" },
];

const templates: FlowTemplate[] = [
  { kind: "agent", title: "Ask an agent", detail: "Reads, sorts, writes" },
  { kind: "action", title: "Send email", detail: "Gmail", icon: "mail" },
];

export function Automation({ status, run }: { status: FlowStatusMap; run: () => void }) {
  return (
    <FlowBuilder
      name="Onboard new signups"
      steps={steps}
      templates={templates}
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
    },
    {
      slug: "flow-builder-empty",
      name: "从空流程开始",
      description:
        "空态显示 Add a trigger；自定义触发器与「+」菜单模板，If / else 模板自带命名路径。",
      file: "flow-builder/empty.tsx",
    },
  ],
  api: [
    {
      name: "name",
      type: "ReactNode",
      defaultValue: '"Untitled workflow"',
      description: "工作流名称，显示在头部；缺省时回退到 labels.untitled。",
    },
    {
      name: "steps",
      type: "FlowStep[]",
      defaultValue: "—",
      description:
        "受控的流程步骤列表，第一步是触发器。步骤结构为 { id, kind, title, detail?, note?, icon?, paths? }。",
    },
    {
      name: "defaultSteps",
      type: "FlowStep[]",
      defaultValue: "[]",
      description: "非受控初始流程步骤列表。",
    },
    {
      name: "onStepsChange",
      type: "(steps: FlowStep[]) => void",
      defaultValue: "—",
      description: "每次添加、移动、删除或撤销步骤后回调。",
    },
    {
      name: "templates",
      type: "FlowTemplate[]",
      defaultValue: "[]",
      description: "「+」菜单提供的步骤模板；为空时不渲染「+」按钮。",
    },
    {
      name: "triggers",
      type: "FlowTemplate[]",
      defaultValue: "[]",
      description: "流程为空时「Add a trigger」菜单提供的触发器模板；为空时仅显示空态提示。",
    },
    {
      name: "status",
      type: 'Record<string, "idle" | "running" | "done" | "failed" | "skipped">',
      defaultValue: "—",
      description:
        "测试运行状态，按步骤 id 或路径 id 索引；路径 id 设为 skipped 时整条路径淡出。每步耗时由组件从状态变化自动测量。",
    },
    {
      name: "selected",
      type: "string | null",
      defaultValue: "—",
      description: "受控的选中步骤 id。",
    },
    {
      name: "defaultSelected",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始选中步骤 id。",
    },
    {
      name: "onSelect",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "选中步骤变化时触发，用于联动外部检查器。",
    },
    {
      name: "onRun",
      type: "() => void",
      defaultValue: "—",
      description: "点击 Run test 时触发；需要至少两个步骤才可运行，未提供时不渲染运行按钮。",
    },
    {
      name: "onStop",
      type: "() => void",
      defaultValue: "—",
      description: "运行中点击 Stop 时触发。",
    },
    {
      name: "height",
      type: "number",
      defaultValue: "420",
      description:
        "画布高度（px），支持双向滚动和拖拽平移。运行步骤离开可视范围时只滚动画布，不移动页面焦点。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读模式：可选中与运行，但禁止添加、移动、删除或撤销。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用模式：在只读基础上禁用步骤卡片选择与运行按钮。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: '流程校验错误提示，显示在底部并以 role="alert" 播报。',
    },
    {
      name: "labels",
      type: "Partial<FlowBuilderLabels>",
      defaultValue: "默认英文文案",
      description: "覆盖组件内部生成的按钮、状态标签、空态与无障碍播报文案。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点额外类名；组件无自己的背景，直接坐在宿主页面之上。",
    },
  ],
  accessibility: [
    "每个步骤是 aria-pressed 切换按钮，状态（Running / Passed / Failed / Skipped）经 aria-describedby 一并读出。",
    "选中步骤后，点击卡片右上角的垃圾桶删除，或按 Tab 后按 Enter。删除分支会保留第一条路径并移除其余路径，可用 Undo 恢复。测试运行时暂停删除。",
    "每个「+」按位置命名：Add a step after Research the company、Add a step at the start of Self-serve。",
    "「+」菜单是真菜单：打开即聚焦首项，方向键移动，Esc 关闭并把焦点还给「+」。",
    "键盘：Tab 遍历步骤与「+」；↑/↓/Home/End 按阅读顺序移动（进入路径）；Alt+↑/↓ 在同序列内排序；Backspace 删除并把焦点交给前一步；Cmd/Ctrl+Z 撤销；Esc 清除选中。",
    "添加、删除、撤销与运行汇总在礼貌 live region 播报，校验错误以 role=alert 播报。",
    "运行光点、note 流光与入场动画均遵循 prefers-reduced-motion: reduce；时长使用 --ui-duration-* Token，焦点环使用 ring Token。",
  ],
};

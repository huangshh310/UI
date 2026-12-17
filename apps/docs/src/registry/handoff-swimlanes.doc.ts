import { HandoffSwimlanesBasic } from "@/demos/handoff-swimlanes/basic";
import { HandoffSwimlanesClassic } from "@/demos/handoff-swimlanes/classic";
import type { ComponentDoc } from "./registry.types";

export const HANDOFF_SWIMLANES_DOC: ComponentDoc = {
  slug: "handoff-swimlanes",
  name: "Handoff Swimlanes",
  category: "ai",
  registryName: "handoff-swimlanes",
  createdAt: "2026-12-17",
  dependencies: ["@base-ui/react", "lucide-react", "clsx", "tailwind-merge"],
  description:
    "以跨参与者横向泳道图展示多智能体、成员与工具之间的并行任务、交接路径与就地审批门：正交交接线表达上游至下游的流转，点击任意泳道或节点可在顶层检查器查看详情、统计并就地完成批准或拒绝。",
  usage: `import { HandoffSwimlanes, type SwimLane, type SwimTask } from "@/components/ui/handoff-swimlanes";

const lanes: SwimLane[] = [
  { id: "you", name: "负责人", kind: "person", role: "审批" },
  { id: "coder", name: "开发", kind: "agent", role: "编写代码", tone: "violet" },
  { id: "writer", name: "文档", kind: "agent", role: "更新日志", tone: "teal" },
];

const tasks: SwimTask[] = [
  { id: "start", lane: "you", kind: "start", title: "发起", status: "done", after: [] },
  { id: "code", lane: "coder", title: "修复舍入", status: "done", after: ["start"] },
  { id: "docs", lane: "writer", title: "起草日志", status: "done", after: ["start"] },
  { id: "gate", lane: "you", kind: "gate", title: "批准部署", status: "waiting", after: ["code", "docs"] },
];

export function Demo() {
  return <HandoffSwimlanes title="发布流程" lanes={lanes} tasks={tasks} onApprove={(t) => console.log(t.id)} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "并行开发与就地审批",
      description:
        "6 条泳道展示规划拆解、代码与文档并行汇合到审批菱形的完整交接流程。点击「批准生产部署」可在浮层内直接批准并推进部署。",
      file: "handoff-swimlanes/basic.tsx",
      Demo: HandoffSwimlanesBasic,
    },
    {
      slug: "classic",
      name: "Classic 风格与失败重试流光",
      description:
        '使用 surface="classic" 胶囊标签与圆角任务框，展示失败步骤由后续任务恢复且当前压测阶段带有流光交接线的运行中状态。',
      file: "handoff-swimlanes/classic.tsx",
      Demo: HandoffSwimlanesClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "lanes",
      type: "readonly SwimLane[]",
      defaultValue: "必填",
      description: "横向泳道定义，支持 person（成员）、agent（智能体）与 tool（工具）三类参与者。",
    },
    {
      name: "tasks",
      type: "readonly SwimTask[]",
      defaultValue: "必填",
      description:
        "流程节点列表，支持 start / task / gate / end 四种形态与 after 依赖数组（自动并行对齐与环路容错）。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"交接泳道"',
      description: "顶部栏标题，同时作为组件区域的可访问名称。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 克制圆角与 Classic 胶囊徽章视觉预设。",
    },
    {
      name: "laneHeight / fitHeight",
      type: "number / number",
      defaultValue: "60 / 无",
      description: "单条泳道高度（最小 48px）与可选限高滚动模式。",
    },
    {
      name: "onSelect / onApprove / onReject",
      type: "(task) => void",
      defaultValue: "无",
      description: "节点详情展开关闭回调，以及审批门 waiting 态下点击批准或拒绝时的回调。",
    },
  ],
  accessibility: [
    "键盘 Tab 顺序先遍历所有左侧泳道按钮，再按从左到右逐列、同列从上到下的拓扑顺序遍历全部节点。",
    "详情浮层基于 @base-ui/react Popover 渲染在顶层，自动更新 aria-expanded、碰撞避让，按 Esc 关闭并将焦点精确归还触发按钮。",
    "SVG 交接连线与锚点标记为 aria-hidden，上下游交接关系在节点详情卡以文字呈现；运行状态与完成计数由礼貌级 live region 播报。",
    "容器宽度低于 520px 时左侧泳道自动折叠为纯图标列，画布自适应缩放避免横向溢出；全部动效受 prefers-reduced-motion 保护。",
  ],
};

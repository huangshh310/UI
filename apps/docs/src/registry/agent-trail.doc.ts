import type { ComponentDoc } from "./registry.types";

export const AGENT_TRAIL_DOC: ComponentDoc = {
  slug: "agent-trail",
  name: "Agent Trail",
  description:
    "智能体执行轨迹卡片：串联已完成步骤耗时、运行中 S 弯子步骤分支与流光脉冲、超 6 项折叠窗口及虚线门禁审批抽屉。",
  category: "ai",
  registryName: "agent-trail",
  createdAt: "2026-12-24",
  usage: `import { AgentTrail, type AgentTrailData } from "@/components/ui/agent-trail";

export function Example({ data }: { data: AgentTrailData }) {
  return (
    <AgentTrail
      data={data}
      onApprove={(stepId) => console.log("approve", stepId)}
      onDecline={(stepId) => console.log("decline", stepId)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "实时 5 步执行轨迹与审批门禁（默认）",
      description:
        "实时演练「修复结算页空购物车崩溃」的 5 步执行轨迹：步骤 1–2 展示完成耗时，步骤 3 展开 4 条子步骤并伴随 S 弯流光脉冲推进，步骤 5 进入「待你确认」支持展开审批抽屉批准或拒绝。",
      file: "agent-trail/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框与超 6 条子步骤折叠",
      description:
        "对比 Classic 边框样式并演示超过 6 条子步骤时的 5 项聚焦窗口，支持「+N 条更早」「+N 条更多」展开与「收起部分」回折。",
      file: "agent-trail/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空轨迹提示以及带重试回调的错误视图。",
      file: "agent-trail/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部流水线数据适配与审批流转",
      description:
        "使用 adapter 将自定义流水线结构映射为 AgentTrailData，并联动审批批准与拒绝状态切换。",
      file: "agent-trail/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AgentTrailData | TSource",
      defaultValue: "—",
      description:
        "包含可选 title、agent 与 steps 步骤列表的轨迹数据，或搭配 adapter 映射外部负载。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换通透微阴影卡片（clean）或显式边框容器（classic）。",
    },
    {
      name: "expanded / defaultExpanded / onExpandedChange",
      type: "readonly string[] / readonly string[] / (ids: string[]) => void",
      defaultValue: "运行中步骤自动展开",
      description: "受控或非受控管理含子步骤节点的展开集合。",
    },
    {
      name: "onApprove / onDecline",
      type: "(stepId: string) => void",
      defaultValue: "—",
      description: "审批抽屉中点击「批准」或「拒绝」时触发，携带对应步骤 ID。",
    },
    {
      name: "status / error / onRetry",
      type: "DataStatus / ReactNode / () => void",
      defaultValue: "按数据推导",
      description: "加载、空态与错误重试视图配置，由 DataState 统一承载。",
    },
    {
      name: "labels",
      type: "Partial<AgentTrailLabels>",
      defaultValue: "简体中文默认文案",
      description: "覆盖运行状态词、审批门禁文案、折叠按钮与无障碍标签。",
    },
  ],
  accessibility: [
    "轨迹容器使用原生 <section>、<ol> 与 <output>，禁止在非语义元素上模拟角色或嵌套交互按钮。",
    "含子步骤的步骤行通过原生 <button> 与 aria-expanded 控制展开，右侧「待你确认」按钮与之平级排布，互不嵌套。",
    "点击「待你确认」展开审批抽屉后自动将焦点移至「批准」按钮；抽屉内按 Escape 收起并将焦点归还触发按钮。",
    "旋转圆弧、状态词流光、S 弯蓝色脉冲与脉冲光环全部遵循 prefers-reduced-motion 偏好设置。",
  ],
};

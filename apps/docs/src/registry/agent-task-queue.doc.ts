import type { ComponentDoc } from "./registry.types";

export const AGENT_TASK_QUEUE_DOC: ComponentDoc = {
  slug: "agent-task-queue",
  name: "Agent Task Queue",
  description:
    "单智能体任务叠卡队列：收起态以三层叠卡展示当前执行任务与等待余量，展开后支持悬停暂停、优先插队与移除排队任务。",
  category: "ai",
  registryName: "agent-task-queue",
  createdAt: "2026-12-24",
  usage: `import { AgentTaskQueue, type AgentTaskQueueData } from "@/components/ui/agent-task-queue";

export function Example({ data }: { data: AgentTaskQueueData }) {
  return <AgentTaskQueue data={data} onHoldChange={(held) => console.log(held)} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "三层叠卡实时推进与展开重排（默认）",
      description:
        "默认收起为三层叠卡并实时推进首卡环形进度：满 100% 转为绿底勾号后上浮离场、次卡晋升、今日完成计数滚动 +1 并从尾部补入新任务；展开后悬停或聚焦列表自动暂停推进，支持优先插队与移除。",
      file: "agent-task-queue/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框展开列表与单任务只读态",
      description:
        "对比 Classic 圆角边框表面下的默认展开可重排列表，以及等待数为 0 时自动隐藏展开按钮的单任务只读视图。",
      file: "agent-task-queue/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空队列提示与带重试按钮的错误状态视图。",
      file: "agent-task-queue/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部队列负载适配与受控展开",
      description:
        "通过 adapter 将自有后端任务数据结构映射为队列模型，并与外部按钮联动受控切换叠卡展开与收起。",
      file: "agent-task-queue/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AgentTaskQueueData | TSource",
      defaultValue: "—",
      description:
        "队列数据 { agent?, jobs, completedToday? }；传入 adapter 可直接映射任意外部任务负载。",
    },
    {
      name: "agent / jobs / completedToday",
      type: "TaskQueueAgent / readonly TaskQueueJob[] / number",
      defaultValue: "—",
      description: "直传智能体信息、任务数组与今日完成数，优先级高于 data 对应字段。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换 10px 轻阴影白底卡片（clean）或 16px 显式边框卡片（classic）。",
    },
    {
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open: boolean) => void",
      defaultValue: "false",
      description: "受控或非受控的叠卡展开状态；当等待任务数为 0 时自动隐藏展开切换按钮。",
    },
    {
      name: "onJobsChange",
      type: "(jobs: TaskQueueJob[]) => void",
      defaultValue: "—",
      description:
        "队列变更回调；传入时展开态卡片右上显现「优先执行」「移除」操作按钮，省略时为只读队列。",
    },
    {
      name: "onHoldChange",
      type: "(held: boolean) => void",
      defaultValue: "—",
      description:
        "展开列表且鼠标移入或键盘焦点位于列表内部时触发 true，用于暂停外部推进并提示「浏览时已暂停」。",
    },
    {
      name: "status / error / onRetry",
      type: "DataStatus / ReactNode / () => void",
      defaultValue: "按数据推导",
      description: "加载骨架、空态提示与错误重试视图，支持通过自定义状态槽位覆盖。",
    },
    {
      name: "labels",
      type: "Partial<AgentTaskQueueLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖状态词、操作按钮文案、计数后缀及无障碍播报标签。",
    },
  ],
  accessibility: [
    "整体采用原生 <section>、<ol> 与 <output> 语义结构，避免在通用容器上堆砌 ARIA role；展开按钮通过 useId() 绑定唯一 aria-controls 与 aria-expanded。",
    "叠卡收起态下后层卡片内容标记 aria-hidden 且不渲染交互控件，防止键盘焦点落入不可见层。",
    "滚动数字计数器内置 sr-only 准确数值并对滚动数字轨标记 aria-hidden，确保读屏准确播报当前计数。",
    "所有流光文字、像素点阵呼吸、叠卡展开、数字滚动与完成离场动画均严格遵循 prefers-reduced-motion 系统偏好。",
  ],
};

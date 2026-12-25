import type { ComponentDoc } from "./registry.types";

export const MULTI_AGENT_RUN_DOC: ComponentDoc = {
  slug: "multi-agent-run",
  name: "Multi-Agent Run",
  description:
    "多智能体并发执行面板：多个主智能体围绕同一目标并行推进，各自通过树状连线展开子智能体实时进度，支持固定高度自动跟随滚动、手动上滚暂停跟随及停止/重新运行控制。",
  category: "ai",
  registryName: "multi-agent-run",
  createdAt: "2026-12-24",
  usage: `import { MultiAgentRun, type MultiAgentRunData } from "@/components/ui/multi-agent-run";

export function Example({ data }: { data: MultiAgentRunData }) {
  return (
    <MultiAgentRun
      data={data}
      onStop={() => console.log("stop")}
      onRestart={() => console.log("restart")}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "多智能体并发实时演练（默认）",
      description:
        "以「春季版本发布」为例演示 5 个主智能体与 17 个子智能体从「拆解任务中」到逐组并发加入、流光推进直至 17/17 全部完成的完整过程，支持点击分组折叠、手动上滚浮现回底按钮以及中途停止与重新运行。",
      file: "multi-agent-run/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框表面与完成/停止对比",
      description:
        "对比 Classic 表面下的全部完成摘要视图与中途停止状态（未完成子智能体自动切换为停止方块图标并显示「重新运行」按钮）。",
      file: "multi-agent-run/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空态提示与带重试按钮的错误状态视图。",
      file: "multi-agent-run/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部编排负载适配",
      description:
        "通过 adapter 将自有后端编排任务结构映射为 MultiAgentRunData，并响应外部中断信号切换运行状态。",
      file: "multi-agent-run/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "MultiAgentRunData | TSource",
      defaultValue: "—",
      description:
        "执行数据 { goal, runs, state?, elapsed?, stats? }；传入 adapter 可直接映射外部编排接口负载。",
    },
    {
      name: "goal / runs / state / elapsed / stats",
      type: "string / readonly MultiAgentRunGroup[] / MultiAgentRunState / string / readonly MultiAgentRunStat[]",
      defaultValue: "—",
      description: "直传目标、主智能体分组、运行态、耗时与底栏指标，优先级高于 data 同名字段。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换圆角浅阴影白底卡片（clean）或显式边框卡片（classic）。",
    },
    {
      name: "height",
      type: "number",
      defaultValue: "336",
      description: "中间可滚动列表容器的固定像素高度，最小限制为 120px。",
    },
    {
      name: "onStop / onRestart",
      type: "() => void",
      defaultValue: "—",
      description: "底栏右侧控制按钮回调：运行中触发 onStop，完成或停止态触发 onRestart。",
    },
    {
      name: "status / error / onRetry",
      type: "DataStatus / ReactNode / () => void",
      defaultValue: "按数据推导",
      description: "接入 DataState，支持加载骨架、空态提示与错误重试视图及自定义槽位。",
    },
    {
      name: "labels",
      type: "Partial<MultiAgentRunLabels>",
      defaultValue: "中文默认文案",
      description: "自定义统计文案、状态胶囊、规划提示、操作按钮及无障碍标签。",
    },
  ],
  accessibility: [
    '采用原生 <section>、<header>、<footer>、<dl>、<output>、<ul> 与 <button type="button"> 语义结构，避免在通用容器上声明冗余 ARIA role。',
    "固定高度滚动容器设置 tabIndex={0}、明确 aria-label 与 :focus-visible 焦点环，且键盘聚焦时自动隐藏上下 28px 渐隐遮罩避免遮挡焦点项。",
    "每个主智能体分组头通过 useId() 关联唯一 aria-controls 与 aria-expanded，仅使用原生点击激活，无嵌套按钮。",
    "所有旋转弧、流光文字、分组折叠与摘要切换动效均严格遵循 prefers-reduced-motion 系统偏好。",
  ],
};

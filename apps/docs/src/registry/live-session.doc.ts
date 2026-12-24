import type { ComponentDoc } from "./registry.types";

export const LIVE_SESSION_DOC: ComponentDoc = {
  slug: "live-session",
  name: "Live Session",
  description:
    "多智能体实时协同会话台区块：左侧聚合实时多方消息流、附件预览与 @ 提及回复，右上同步团队计划进度并在聚焦特定智能体时自动弱化其余成员步骤，右下实时呈现 120 格共享上下文用量矩阵。",
  category: "blocks",
  registryName: "live-session",
  createdAt: "2026-12-24",
  usage: `import { LiveSession, type LiveSessionData } from "@/components/ui/live-session";

export function Example({ data }: { data: LiveSessionData }) {
  return <LiveSession data={data} live liveSimulation />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 实时多智能体协同会话台（默认）",
      description:
        "点击左栏智能体筛选标签可同步在右侧团队计划弱化非该成员负责的步骤；在底部输入框发送消息会追加用户气泡、触发智能体回复并增长共享上下文用量。",
      file: "live-session/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框表面",
      description: "以 Classic 显式边框与卡片阴影呈现左右双栏协同会话台。",
      file: "live-session/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误",
      description: "通过 status 切换加载骨架、空会话提示以及带重试按钮的错误视图。",
      file: "live-session/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部负载适配、受控聚焦与暂停恢复",
      description:
        "通过 adapter 转换外部会话响应，配合受控 focusAgent 快捷按钮与 onPause / onResume 控制团队计划运行态。",
      file: "live-session/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "LiveSessionData | TSource",
      defaultValue: "—",
      description:
        "包含 agents、messages、steps（含 agent 归属）与可选 context 的会话数据或外部结构适配函数。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "控制容器与三张子卡片的表面边界与阴影层级。",
    },
    {
      name: "live / liveSimulation / liveIntervalMs",
      type: "boolean / boolean / number",
      defaultValue: "false / false / 2800",
      description:
        "live 开启消息流实时态标识；liveSimulation 按节拍落定打字消息、推进计划并增长上下文用量（遵循 prefers-reduced-motion）。",
    },
    {
      name: "focusAgent / defaultFocusAgent / onFocusAgentChange",
      type: "string | null / (id) => void",
      defaultValue: "null",
      description:
        "受控或非受控聚焦智能体 ID；选中后会同步把右侧团队计划中非该成员负责的步骤标记为 dimmed。",
    },
    {
      name: "runState / onPause / onResume",
      type: '"running" | "paused" | "done" / () => void',
      defaultValue: '"running"',
      description: "透传至右侧团队计划卡片，用于暂停与恢复执行状态并同步控制演进节拍。",
    },
    {
      name: "onSend / disableAutoReply / replyDelayMs",
      type: "(payload: StreamSend) => void / boolean / number",
      defaultValue: "— / false / 320",
      description:
        "发送消息回调；默认自动追加用户消息、触发目标智能体回复并更新共享上下文对话分类用量。",
    },
    {
      name: "status / error / onRetry",
      type: '"loading" | "empty" | "error" | "success" / ReactNode / () => void',
      defaultValue: "按 data 推导",
      description: "统一驱动外层 DataState 的加载骨架、空态与带重试能力的错误态。",
    },
  ],
  accessibility: [
    "根区域为语义化 <section> 并以任务标题作为 aria-label，加载态标注 aria-busy。",
    "左侧对话流支持工具栏键盘切换聚焦智能体、消息明细键盘展开及 @ 提及列表选择；右侧计划步骤通过 aria-current='step' 标明当前执行项。",
    "所有实时演进与微动效遵守 prefers-reduced-motion。",
  ],
};

import type { ComponentDoc } from "./registry.types";

export const HANDOFF_REQUEST_DOC: ComponentDoc = {
  slug: "handoff-request",
  name: "Handoff Request",
  description:
    "智能体转人工请求卡片：在紧凑三行布局中呈现主题胶囊、参与过的智能体重叠像素圆片、客户姓名、实时等待/接待计时与一键异步接手或交还操作。",
  category: "ai",
  registryName: "handoff-request",
  createdAt: "2026-12-24",
  usage: `import { HandoffRequest, type HandoffRequestData } from "@/components/ui/handoff-request";

export function Example({ data }: { data: HandoffRequestData }) {
  return (
    <HandoffRequest
      data={data}
      onTakeOver={async () => {
        await new Promise((r) => setTimeout(r, 350));
      }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "多客户接力队列与异步接手流转（默认）",
      description:
        "默认展示「林书远 · 账单咨询 · 邮件 · #2846」：点击「立即接手」经历 350ms「接入中」后弹性滑入人工像素圆片并切换为「由你接待 0:00」与「交还智能体」；点击「交还智能体」经历 350ms「转交中」后平滑切换至下一位客户「周予安 · 退款核验 · 在线会话 · #2841」并循环。",
      file: "handoff-request/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 边框表面与多智能体溢出对比",
      description:
        "对比 Classic 显式边框表面下的等待接手态（超过 4 个智能体自动折叠为 +N 溢出圆片）与已接手态（人工像素圆片置顶且智能体柔和淡化）。",
      file: "handoff-request/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空数据提示与附带重试按钮的错误状态视图。",
      file: "handoff-request/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部工单负载适配与受控接手",
      description:
        "使用 adapter 映射外部工单数据结构，并与受控 taken 属性联动实现外部坐席控件与卡片按钮双向同步。",
      file: "handoff-request/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "HandoffRequestData | TSource",
      defaultValue: "—",
      description:
        "转人工请求数据 { customer, topic?, topicIcon?, agents?, waitSeconds?, channel?, channelKind?, channelIcon?, ticket? }；传入 adapter 可适配外部业务数据。",
    },
    {
      name: "customer / topic / agents",
      type: "string / string / readonly HandoffAgent[]",
      defaultValue: "—",
      description: "直传客户姓名、主题胶囊文字与参与智能体数组，优先级高于 data 对应字段。",
    },
    {
      name: "waitSeconds / channel / ticket",
      type: "number / string / string",
      defaultValue: "0 / — / —",
      description:
        "初始等待秒数（渲染后每秒递增）、来源渠道名称与工单号；容器窄于 320px 隐藏工单号，窄于 270px 隐藏渠道文字保留图标。",
    },
    {
      name: "taken / defaultTaken",
      type: "boolean / boolean",
      defaultValue: "false",
      description: "受控或非受控的人工接手状态；已接手时自动从 0:00 开始累计接待时长。",
    },
    {
      name: "onTakeOver / onHandBack",
      type: "() => void | Promise<void>",
      defaultValue: "—",
      description:
        "点击「立即接手」或「交还智能体」时触发；返回 Promise 时按钮自动进入「接入中」或「转交中」并标记 aria-busy='true'。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换圆角浅阴影白底卡片（clean）或显式边框卡片（classic）。",
    },
    {
      name: "status / error / onRetry",
      type: "DataStatus / ReactNode / () => void",
      defaultValue: "按数据推导",
      description: "加载骨架、空态提示与错误重试视图，支持自定义状态槽位覆盖。",
    },
    {
      name: "labels",
      type: "Partial<HandoffRequestLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖状态前缀、按钮文案、默认主题、人工圆片名称及无障碍播报内容。",
    },
  ],
  accessibility: [
    "卡片外层使用原生 <section aria-label={customer}> 标识地标，底部操作使用原生 <button type='button'> 并在异步过渡期间声明 aria-busy='true' 与 aria-disabled='true'。",
    "智能体与人工像素圆片均为可键盘聚焦的原生按钮，悬停或聚焦时展示关联 aria-describedby 的 role='tooltip' 名称气泡。",
    "内置 <output className='sr-only' aria-live='polite'> 播报接入中、已接手、转交中与已交还的状态变化。",
    "所有弹簧滑入、圆片上浮、模糊交叉淡入与等待旋转弧均严格遵循 prefers-reduced-motion 系统偏好。",
  ],
};

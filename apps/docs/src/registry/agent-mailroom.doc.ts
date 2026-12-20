import type { ComponentDoc } from "./registry.types";

export const AGENT_MAILROOM_DOC: ComponentDoc = {
  slug: "agent-mailroom",
  name: "AgentMailroom",
  description:
    "多通道请求分拣看板：数据由使用者提供并可经 adapter 转换，收件箱、分拣助手与待你处理三卡连线联动，已分拣请求实时落入各团队看板，支持加载 / 空 / 错误状态与受控详情弹窗。",
  category: "ai",
  registryName: "agent-mailroom",
  usage: `import { AgentMailroom, type AgentMailroomData } from "@/components/ui/agent-mailroom";

interface HelpdeskFeed {
  groups: { key: string; label: string; workers: { code: string; title: string }[] }[];
  messages: { uid: string; author: string; title: string; stage: "new" | "reading" | "routing" | "routed"; owner?: string }[];
}

const toMailroom = (feed: HelpdeskFeed): AgentMailroomData => ({
  teams: feed.groups.map((g) => ({
    id: g.key,
    name: g.label,
    agents: g.workers.map((w) => ({ id: w.code, name: w.title })),
  })),
  mail: feed.messages.map((m) => ({
    id: m.uid,
    from: m.author,
    subject: m.title,
    state: m.stage,
    to: m.owner,
  })),
});

export function Mailroom({ response, isLoading, error, refetch }: {
  response?: HelpdeskFeed;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentMailroom
      title="智能体收发室"
      data={response}
      adapter={toMailroom}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onMailSelect={(mail) => console.log(mail)}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "多通道自动分拣看板",
      description:
        "来自 Gmail、Stripe、Slack、Intercom、Linear 与 HubSpot 的请求经分拣助手阅读后，沿高亮连线发往账单、支持、销售团队或待你处理；点击任意请求打开详情弹窗。",
      file: "agent-mailroom/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题栏保持可见。",
      file: "agent-mailroom/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入工单接口结构，经 adapter 转换为 AgentMailroomData 并覆盖内置文案。",
      file: "agent-mailroom/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentMailroomData | TSource",
      defaultValue: "—",
      description: "收发室数据：包含 mail、teams 与可选 dispatcher；缺省或两者均为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentMailroomData",
      defaultValue: "—",
      description: "把自有接口数据转换为 AgentMailroomData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按 data 是否为空自动推导。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮并触发回调。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"智能体收发室"',
      description: "看板顶部标题与无障碍分组名称。",
    },
    {
      name: "limit",
      type: "number",
      defaultValue: "3",
      description: "收件箱展示的最大条数，超出部分以汇总提示计入。",
    },
    {
      name: "selectedMailId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前打开详情的请求 ID。",
    },
    {
      name: "defaultSelectedMailId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始选中请求 ID。",
    },
    {
      name: "onSelectedMailIdChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "打开或关闭请求详情时触发，携带请求 ID 或 null。",
    },
    {
      name: "onMailSelect",
      type: "(mail: MailroomMail | null) => void",
      defaultValue: "—",
      description: "打开或关闭请求详情时回调完整请求对象或 null。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "按当前语言环境分组",
      description: "格式化收件箱、待你处理与团队看板计数。",
    },
    {
      name: "labels",
      type: "Partial<AgentMailroomLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部用户可见文案、读屏播报与状态文案。",
    },
  ],
  accessibility: [
    "根容器以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "每条请求均为按钮并可打开 aria-modal 模态对话框。",
    "模态对话框以主题标题作为 aria-labelledby，打开时移入焦点并在内部循环 Tab；Escape 与点击遮罩均可关闭并把焦点归还触发请求。",
    "分拣助手的阅读、路由与转交状态通过 polite aria-live 区域实时播报；连线与端口圆点标记为装饰元素。",
  ],
};

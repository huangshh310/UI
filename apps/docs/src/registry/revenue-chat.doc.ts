import type { ComponentDoc } from "./registry.types";

export const REVENUE_CHAT_DOC: ComponentDoc = {
  slug: "revenue-chat",
  name: "Revenue Chat",
  description:
    "营收数据与图表对话分析区块：集成了 3×3 动态像素思考标、流式文本回答、KPI 指标卡、可横向拖拽框选的周度同比折线图与 Q4 预测虚线图、可点击高亮的堆叠柱状图、锚定式图表追问浮层（带引用气泡回填）以及底部对话输入框。",
  category: "blocks",
  registryName: "revenue-chat",
  createdAt: "2026-12-24",
  usage: `import { RevenueChat, type RevenueChatData } from "@/components/ui/revenue-chat";

export function Example({ data }: { data: RevenueChatData }) {
  return <RevenueChat data={data} liveIntro className="h-[740px]" />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 对话线程、拖拽折线图与柱图追问（默认）",
      description:
        "支持在折线图上横向拖拽框选时段或点击任一大区柱体弹出追问浮层，提交后自动生成带引用条的追问气泡与对应图表拆解，也可点击底部追问胶囊一键生成 Q4 预测图。",
      file: "revenue-chat/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框表面",
      description: "使用 Classic 显式边框容器展示完整营收分析对话线程与内嵌图表。",
      file: "revenue-chat/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空白起始与错误",
      description:
        "通过 status 切换加载骨架、带推荐问题胶囊的空白起始视图，以及支持重试的错误状态。",
      file: "revenue-chat/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部数据映射与自定义 onAsk 回调",
      description:
        "通过 adapter 接入外部会话负载，并通过 onAsk 拦截追问与图表框选上下文返回自定义业务回答。",
      file: "revenue-chat/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "RevenueChatData | TSource",
      defaultValue: "—",
      description: "包含对话轮次 turns 与起始推荐问题 starterPrompts 的数据源或外部适配函数。",
    },
    {
      name: "turns / defaultTurns",
      type: "readonly RevenueChatTurn[]",
      defaultValue: "—",
      description: "直接传入受控或默认对话轮次列表，适合无需封装 data 外壳的接入场景。",
    },
    {
      name: "onAsk",
      type: "(question: string, focus?: RevenueChatFocus) => RevenueAssistantTurn | Promise<RevenueAssistantTurn>",
      defaultValue: "内置图表推导引擎",
      description:
        "用户提交对话或针对图表框选区间/柱体追问时触发；未提供时自动按选区与问题关键词生成回答与图表。",
    },
    {
      name: "liveIntro",
      type: "boolean",
      defaultValue: "false",
      description: "开启后以流式字符与光标动画逐段呈现首屏最后一轮回答，提升展示动态感。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换柔和留白（clean）或显式边框（classic）容器与图表卡片样式。",
    },
  ],
  accessibility: [
    "折线图画布支持键盘焦点（tabIndex=0）、Enter 开启/确认选区、ArrowLeft/ArrowRight/Home/End 移动光标与 Escape 取消。",
    "堆叠柱状图每根柱体均为语义化 <button> 并标注完整金额与占比；所有流式动效与路径描绘遵循 prefers-reduced-motion。",
  ],
};

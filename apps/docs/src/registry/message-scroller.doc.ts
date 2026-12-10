/**
 * MessageScroller 的文档数据：示例清单、API 表格、可访问性说明。
 */
import MessageScrollerBasicDemo from "@/demos/message-scroller/basic";
import MessageScrollerLoadEarlierDemo from "@/demos/message-scroller/load-earlier";
import MessageScrollerStreamingDemo from "@/demos/message-scroller/streaming";
import type { ComponentDoc } from "./registry.types";

export const MESSAGE_SCROLLER_DOC: ComponentDoc = {
  slug: "message-scroller",
  name: "MessageScroller",
  description:
    "聊天气泡场景的滚动容器原语，支持贴底自动跟随、未读归位悬浮按钮、顶部锚定加载更早与回合间跳跃导航。",
  category: "ai",
  registryName: "message-scroller",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { MessageScroller, MessageScrollerButton } from "@/components/ui/message-scroller";

export function Example() {
  return (
    <div className="h-[420px]">
      <MessageScroller onLoadEarlier={loadEarlier} hasMore={hasMore}>
        {messages.map((m) => (
          <div key={m.id} data-turn>{m.text}</div>
        ))}
        <MessageScrollerButton />
      </MessageScroller>
    </div>
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "message-scroller-basic",
      name: "静态长线程与归位按钮",
      description:
        "默认贴底定位打开长对话；上滚阅读旧内容时浮现回到底部悬浮按钮，回到贴底后自动清零未读计数。",
      file: "message-scroller/basic.tsx",
      Demo: MessageScrollerBasicDemo,
    },
    {
      slug: "message-scroller-streaming",
      name: "流式回复跟随滚动",
      description:
        "逐段追加的流式回复在贴底状态下自动跟随；上滚立即暂停跟随，归位走平滑滚动并在 prefers-reduced-motion 下降级为 instant。",
      file: "message-scroller/streaming.tsx",
      Demo: MessageScrollerStreamingDemo,
    },
    {
      slug: "message-scroller-load-earlier",
      name: "顶部锚定加载更早",
      description:
        "滚动近顶自动拉取历史，插入后按高度差补偿保持视觉位置不跳变；hasMore 用尽后停止触发并展示到头提示。",
      file: "message-scroller/load-earlier.tsx",
      Demo: MessageScrollerLoadEarlierDemo,
    },
  ],
  api: [
    {
      name: "initialPosition",
      type: '"bottom" | "top"',
      defaultValue: '"bottom"',
      description: "初始定位：bottom 打开即贴底，top 从顶部开始阅读",
    },
    {
      name: "bottomThreshold / topThreshold",
      type: "number",
      defaultValue: "24 / 48",
      description: "判定贴底的像素阈值与触发加载更早的顶部像素阈值",
    },
    {
      name: "onLoadEarlier",
      type: "() => Promise<void> | void",
      defaultValue: "—",
      description: "滚动近顶触发；回调 resolve 时完成插入，组件按高度差补偿保持视觉位置",
    },
    {
      name: "hasMore / loadingEarlier",
      type: "boolean",
      defaultValue: "true / —",
      description: "是否还有更多历史与受控加载标记；hasMore 为 false 后不再触发",
    },
    {
      name: "header / footer",
      type: "ReactNode",
      defaultValue: "—",
      description: "固定在视口外（不随内容滚动）的头部/尾部插槽，内部可使用 useMessageScroller",
    },
    {
      name: "unreadCount",
      type: "number",
      defaultValue: "0",
      description: "离开底部期间的未读计数，透传给归位按钮徽标展示",
    },
    {
      name: "turnSelector",
      type: "string",
      defaultValue: '"[data-turn]"',
      description: "回合导航的选择器，配合 useMessageScroller().scrollToTurn 跳跃",
    },
    {
      name: "useMessageScroller()",
      type: "MessageScrollerHandle",
      defaultValue: "—",
      description:
        "暴露 scrollToBottom({smooth})/isAtBottom/canScrollUp/scrollToTurn(direction)；脱离组件调用抛错",
    },
  ],
  accessibility: [
    "纯滚动容器带 tabIndex=0 与 focus-visible 焦点环，键盘用户可聚焦后使用原生方向键滚动。",
    "平滑滚动遵循 prefers-reduced-motion 自动降级为 instant，按钮显隐过渡带 motion-reduce 降级。",
    "加载更早期间视口标记 aria-busy，辅助技术可感知内容更新中状态。",
  ],
};

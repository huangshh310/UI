/**
 * MessageScroller 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const MESSAGE_SCROLLER_DOC: ComponentDoc = {
  slug: "message-scroller",
  name: "MessageScroller",
  description:
    "聊天气泡场景的滚动容器原语，支持贴底自动跟随、未读归位悬浮按钮、顶部锚定加载更早与回合间跳跃导航。",
  category: "ai",
  registryName: "message-scroller",
  usage: `import { MessageScroller, MessageScrollerButton } from "@/components/ui/message-scroller";

export function Example({ messages, hasMore, unreadCount, loadEarlier, onAtBottomChange }: {
  messages: { id: string; text: string }[];
  hasMore: boolean;
  unreadCount: number;
  loadEarlier: () => Promise<void>;
  onAtBottomChange: (atBottom: boolean) => void;
}) {
  return (
    <div className="h-[420px]">
      <MessageScroller
        hasMore={hasMore}
        unreadCount={unreadCount}
        onLoadEarlier={loadEarlier}
        onAtBottomChange={onAtBottomChange}
        labels={{ scrollToBottom: "回到底部" }}
      >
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
    },
    {
      slug: "message-scroller-streaming",
      name: "流式回复跟随滚动",
      description:
        "逐段追加的流式回复在贴底状态下自动跟随；上滚立即暂停跟随，归位走平滑滚动并在 prefers-reduced-motion 下降级为 instant。",
      file: "message-scroller/streaming.tsx",
    },
    {
      slug: "message-scroller-load-earlier",
      name: "顶部锚定加载更早",
      description:
        "滚动近顶自动拉取历史，插入后按高度差补偿保持视觉位置不跳变；hasMore 用尽后停止触发并展示到头提示。",
      file: "message-scroller/load-earlier.tsx",
    },
  ],
  api: [
    {
      name: "initialPosition",
      type: '"bottom" | "top"',
      defaultValue: '"bottom"',
      description: "初始定位：bottom 打开即贴底，top 从顶部开始阅读。",
    },
    {
      name: "bottomThreshold",
      type: "number",
      defaultValue: "24",
      description: "判定贴底的像素阈值。",
    },
    {
      name: "topThreshold",
      type: "number",
      defaultValue: "48",
      description: "触发加载更早的顶部像素阈值。",
    },
    {
      name: "hasMore",
      type: "boolean",
      defaultValue: "true",
      description: "是否还有更多历史内容；为 false 后不再触发 onLoadEarlier。",
    },
    {
      name: "loadingEarlier",
      type: "boolean",
      defaultValue: "—",
      description: "受控的加载中标记；省略时由组件内部维护。",
    },
    {
      name: "unreadCount",
      type: "number",
      defaultValue: "0",
      description: "离开底部期间的未读计数，透传给归位按钮徽标展示。",
    },
    {
      name: "turnSelector",
      type: "string",
      defaultValue: '"[data-turn]"',
      description: "回合导航的选择器，配合 useMessageScroller().scrollToTurn 跳跃。",
    },
    {
      name: "viewportClassName",
      type: "string",
      defaultValue: "—",
      description: "滚动视口元素的附加类名。",
    },
    {
      name: "header",
      type: "ReactNode",
      defaultValue: "—",
      description: "固定在滚动视口上方的头部插槽，内部可使用 useMessageScroller。",
    },
    {
      name: "footer",
      type: "ReactNode",
      defaultValue: "—",
      description: "固定在滚动视口下方的尾部插槽，内部可使用 useMessageScroller。",
    },
    {
      name: "labels",
      type: "Partial<MessageScrollerLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖归位按钮默认文案与未读计数徽标格式化函数。",
    },
    {
      name: "onLoadEarlier",
      type: "() => Promise<void> | void",
      defaultValue: "—",
      description: "滚动近顶时触发；回调 resolve 时完成插入，组件按高度差补偿保持视觉位置。",
    },
    {
      name: "onAtBottomChange",
      type: "(atBottom: boolean) => void",
      defaultValue: "—",
      description: "贴底状态变化时触发。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根容器附加类名。",
    },
  ],
  accessibility: [
    "纯滚动容器带 tabIndex=0 与 focus-visible 焦点环，键盘用户可聚焦后使用原生方向键滚动。",
    "平滑滚动遵循 prefers-reduced-motion 自动降级为 instant，按钮显隐过渡带 motion-reduce 降级。",
    "加载更早期间视口标记 aria-busy，辅助技术可感知内容更新中状态。",
  ],
};

"use client";

/**
 * 示例：ConversationScrollButton 极简圆形悬浮归位按钮、未读角标与滚动归位交互预览。
 */
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
  Message,
  MessageContent,
} from "@matt-ui/ui";
import { Plus } from "lucide-react";
import { useState } from "react";

const SEED_MESSAGES = [
  { id: "v1", role: "user" as const, text: "可以把回到底部按钮做成更轻量的圆形悬浮箭头吗？" },
  {
    id: "v2",
    role: "assistant" as const,
    text: '将 ConversationScrollButton 设置为 variant="icon" 即可切换为极简圆形悬浮按钮，并自动在右上角挂载主色未读角标。',
  },
  { id: "v3", role: "user" as const, text: "上滚浏览旧消息时收到新回复，如何一眼察觉？" },
  {
    id: "v4",
    role: "assistant" as const,
    text: "离开底部期间的新消息会实时累计到 unreadCount，右上角角标自动更新；点击圆形按钮即可平滑归位并清零未读。",
  },
];

const EXTRA_UPDATES = [
  "新增提示：点击圆形按钮会平滑滚动至最新一条回复，并自动清空未读计数。",
  "也可以结合 unreadCount 受控属性，在后台流式到达新消息时实时刷新右上角数字角标。",
];

const VariantsFooter = ({ unread, onAdd }: { unread: number; onAdd: () => void }) => (
  <div className="flex items-center justify-between gap-2">
    <span className="font-mono text-[11px] text-muted-foreground">
      {unread > 0 ? `有 ${unread} 条未读 · 点击圆形按钮直达底部` : "已定位至最新回复"}
    </span>
    <button
      type="button"
      onClick={onAdd}
      className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-solid border-border bg-secondary/75 px-3 font-sans text-[11.5px] font-medium whitespace-nowrap text-foreground transition-colors hover:bg-accent/70 outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring dark:border-white/10 dark:bg-white/[0.07]"
    >
      <Plus aria-hidden="true" className="size-3" />
      <span>模拟新消息</span>
    </button>
  </div>
);

export default function ConversationVariantsDemo() {
  const [messages, setMessages] = useState(SEED_MESSAGES);
  const [atBottom, setAtBottom] = useState(false);
  const [unread, setUnread] = useState(3);

  const pushIncoming = () => {
    const idx = (messages.length - SEED_MESSAGES.length) % EXTRA_UPDATES.length;
    setMessages((prev) => [
      ...prev,
      { id: `v-${prev.length + 1}`, role: "assistant", text: EXTRA_UPDATES[idx]! },
    ]);
    setUnread((c) => c + 1);
  };

  return (
    <Conversation
      variant="surface"
      fadeEdges
      autoScrollOnMount={false}
      unreadCount={unread}
      onAtBottomChange={(next) => {
        setAtBottom(next);
        if (next) setUnread(0);
      }}
      footer={<VariantsFooter unread={unread} onAdd={pushIncoming} />}
      className="h-[300px] w-full max-w-2xl"
    >
      <ConversationContent size="sm" className="pb-14">
        {messages.map((item) => (
          <Message key={item.id} from={item.role}>
            <MessageContent>{item.text}</MessageContent>
          </Message>
        ))}
      </ConversationContent>
      <ConversationScrollButton
        variant="icon"
        forceVisible={!atBottom || unread > 0}
        onClick={() => setUnread(0)}
      />
    </Conversation>
  );
}

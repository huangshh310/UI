"use client";

/**
 * 示例：Conversation C 端流式对话画布、贴底自动跟随与离开底部未读回底胶囊。
 */
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
  Message,
  MessageContent,
} from "@matt-ui/ui";
import { useState } from "react";

const INITIAL_TURNS = [
  { id: "1", role: "user" as const, text: "想在家做一杯风味干净的浅烘耶加雪菲，手冲参数怎么定？" },
  {
    id: "2",
    role: "assistant" as const,
    text: "建议粉水比 1:15（15g 粉配 225ml 水），水温控制在 91°C 左右。先注水 30ml 闷蒸 30 秒，再分两段中心慢注，总萃取时长约 2 分 10 秒。",
  },
  { id: "3", role: "user" as const, text: "如果喝起来尾段偏涩，通常先调哪一个变量？" },
  {
    id: "4",
    role: "assistant" as const,
    text: "优先把研磨度调粗 1–2 格，其次把水温降到 89°C。尾段发涩多半来自细粉过萃或末段水位下降过慢。",
  },
];

const EXTRA_REPLIES = [
  "如果你使用 V60 锥形滤杯，第二段注水高度保持在粉层上方 3cm 左右，能明显减少翻搅带来的苦涩感。",
  "水质也很关键：TDS 在 60–90ppm 之间的软水最能突出柑橘与白花香气，避免使用矿物质过高的硬水。",
  "冲煮完成后轻晃分享壶 3 秒让上下层浓度融合，稍微降温到 60°C 左右时酸甜层次会更立体。",
];

export default function ConversationBasicDemo() {
  const [turns, setTurns] = useState(INITIAL_TURNS);
  const [atBottom, setAtBottom] = useState(true);
  const [unread, setUnread] = useState(0);

  const appendTurn = () => {
    const idx = (turns.length - INITIAL_TURNS.length) % EXTRA_REPLIES.length;
    setTurns((prev) => [
      ...prev,
      { id: String(prev.length + 1), role: "assistant", text: EXTRA_REPLIES[idx]! },
    ]);
    if (!atBottom) setUnread((c) => c + 1);
  };

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <Conversation
        variant="surface"
        fadeEdges
        unreadCount={unread}
        onAtBottomChange={(next) => {
          setAtBottom(next);
          if (next) setUnread(0);
        }}
        className="h-72"
      >
        <ConversationContent size="sm">
          {turns.map((turn) => (
            <Message key={turn.id} from={turn.role}>
              <MessageContent>{turn.text}</MessageContent>
            </Message>
          ))}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <div className="flex items-center justify-between px-1">
        <span className="font-mono text-[11px] text-muted-foreground">
          {atBottom ? "贴底自动跟随中 · 可向上滚动测试回底胶囊" : `已暂停跟随 · 未读 ${unread} 条`}
        </span>
        <button
          type="button"
          onClick={appendTurn}
          className="cursor-pointer rounded-full border border-solid border-border/85 bg-card px-3 py-1 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/70 dark:border-white/12"
        >
          追加一条流式回复
        </button>
      </div>
    </div>
  );
}

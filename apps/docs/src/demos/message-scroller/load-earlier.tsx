"use client";

/**
 * 示例：MessageScroller 顶部锚定加载更早——滚动近顶自动拉取历史，
 * 插入后按高度差补偿保持视觉位置不跳变，hasMore 用尽后停止触发。
 */
import { MessageScroller, MessageScrollerButton } from "@matt-ui/ui";
import { useCallback, useRef, useState } from "react";

interface HistoryItem {
  id: number;
  role: "user" | "assistant";
  text: string;
}

const TOTAL_PAGES = 4;
const PAGE_SIZE = 4;
const FETCH_MS = 650;

const buildBatch = (page: number): HistoryItem[] =>
  Array.from({ length: PAGE_SIZE }, (_, index) => {
    const id = page * PAGE_SIZE + index;
    return {
      id,
      role: id % 2 === 0 ? "user" : "assistant",
      text:
        id % 2 === 0
          ? `第 ${id + 1} 条提问：增量同步任务在凌晨窗口为什么会偶发延迟？`
          : `第 ${id + 1} 条回复：凌晨延迟通常来自备份任务抢占了 I/O，建议把同步窗口后移 40 分钟并给 binlog 拉取单独的带宽配额，历史数据回放期间再降低并发度。`,
    };
  });

const BubbleRow = ({ item }: { item: HistoryItem }) => (
  <div data-turn className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}>
    <div
      className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
        item.role === "user"
          ? "rounded-br-md bg-primary text-primary-foreground"
          : "rounded-bl-md border border-solid border-border bg-muted/60 text-foreground"
      }`}
    >
      {item.text}
    </div>
  </div>
);

/** 历史分页状态机：向上翻页拉取更早消息，用尽后标记 hasMore=false */
const useEarlierPages = () => {
  const [items, setItems] = useState<HistoryItem[]>(() => buildBatch(0));
  const loadedPagesRef = useRef(1);
  const [loadedCount, setLoadedCount] = useState(PAGE_SIZE);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const onLoadEarlier = useCallback(async () => {
    setLoading(true);
    // 模拟远端拉取一页更早的历史
    await new Promise<void>((resolve) => {
      setTimeout(resolve, FETCH_MS);
    });
    const page = loadedPagesRef.current;
    if (page < TOTAL_PAGES) {
      loadedPagesRef.current = page + 1;
      setItems((prev) => [...buildBatch(page), ...prev]);
      setLoadedCount((prev) => prev + PAGE_SIZE);
    }
    if (page + 1 >= TOTAL_PAGES) {
      setHasMore(false);
    }
    setLoading(false);
  }, []);

  return { items, loadedCount, hasMore, loading, onLoadEarlier };
};

const EdgeHint = ({ loading, hasMore }: { loading: boolean; hasMore: boolean }) => {
  if (loading) {
    return (
      <div className="flex justify-center py-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 animate-spin rounded-full border border-solid border-muted-foreground/30 border-t-muted-foreground" />
          正在加载更早的消息…
        </span>
      </div>
    );
  }
  if (!hasMore) {
    return (
      <div className="py-3 text-center text-xs text-muted-foreground/70">
        — 已经到最早的记录了 —
      </div>
    );
  }
  return null;
};

export default function MessageScrollerLoadEarlierDemo() {
  const { items, loadedCount, hasMore, loading, onLoadEarlier } = useEarlierPages();
  return (
    <div className="flex h-[420px] flex-col overflow-hidden rounded-xl border border-solid border-border bg-background">
      <div className="flex items-center justify-between border-0 border-b border-solid border-border px-4 py-2.5 text-xs text-muted-foreground">
        <span>已加载 {loadedCount} 条历史消息</span>
        <span>{hasMore ? "滚动到顶部加载更早" : "没有更多历史了"}</span>
      </div>
      <div className="min-h-0 flex-1">
        <MessageScroller hasMore={hasMore} onLoadEarlier={onLoadEarlier}>
          <EdgeHint loading={loading} hasMore={hasMore} />
          <div className="flex flex-col gap-3 px-4 py-4">
            {items.map((item) => (
              <BubbleRow key={item.id} item={item} />
            ))}
          </div>
          <MessageScrollerButton />
        </MessageScroller>
      </div>
    </div>
  );
}

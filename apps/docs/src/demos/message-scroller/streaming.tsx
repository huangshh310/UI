"use client";

/**
 * 示例：MessageScroller 流式回复——逐段追加时贴底自动跟随，上滚阅读则暂停跟随并浮现归位按钮；
 * 归位走平滑滚动，prefers-reduced-motion 下自动降级为 instant。
 */
import { MessageScroller, MessageScrollerButton, useMessageScroller } from "@matt-ui/ui";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const FULL_REPLY =
  "这次发布阻塞的直接原因是结算服务的库存扣减链路在高峰期出现行锁竞争。拆解下来有三处可以立刻动手：第一，把批量扣减按仓库维度分片，把单行热点拆成多个库存桶，这是收益最大的一步；第二，把确认订单的同步调用改成事件驱动，支付侧只依赖最终一致性，能削掉峰值期 40% 的写放大；第三，给库存服务单独上一组只读副本，把查询流量从主库剥离。中期还值得评估的是引入库存预占机制，用软预留代替硬扣减，超卖防护交给对账任务兜底。如果只能先做一件，优先做分片，改造范围小且不需要上下游配合。";

const CHUNK = 6;
const TICK_MS = 90;

/** 打字机式流式输出状态机：start/pause/restart 控制逐段追加 */
const useTypewriter = () => {
  const [text, setText] = useState("");
  const [streaming, setStreaming] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    clearInterval(timerRef.current ?? undefined);
    timerRef.current = null;
    setStreaming(false);
  }, []);

  const start = useCallback(() => {
    if (timerRef.current) {
      return;
    }
    setStreaming(true);
    timerRef.current = setInterval(() => {
      setText((prev) => {
        if (prev.length >= FULL_REPLY.length) {
          stop();
          return prev;
        }
        return FULL_REPLY.slice(0, prev.length + CHUNK);
      });
    }, TICK_MS);
  }, [stop]);

  const restart = useCallback(() => {
    stop();
    setText("");
    start();
  }, [start, stop]);

  useEffect(() => {
    start();
    return stop;
  }, [start, stop]);

  return { text, streaming, start, stop, restart };
};

/** 演示内嵌的状态条：读取 hook 暴露的贴底/可回滚状态 */
const ScrollerStatusBar = ({ streaming }: { streaming: boolean }) => {
  const { isAtBottom, canScrollUp } = useMessageScroller();
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <span
        className={`inline-block size-1.5 rounded-full ${streaming ? "bg-signal animate-pulse" : "bg-muted-foreground/40"}`}
      />
      <span>{streaming ? "回复生成中" : "生成完成"}</span>
      <span className="text-border">·</span>
      <span>{isAtBottom ? "贴底跟随" : canScrollUp ? "已暂停跟随" : "顶部"}</span>
    </div>
  );
};

const ControlButton = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex h-7 cursor-pointer appearance-none items-center gap-1 rounded-md border border-solid border-border bg-transparent px-2 text-xs text-foreground hover:bg-muted"
  >
    {children}
  </button>
);

export default function MessageScrollerStreamingDemo() {
  const { text, streaming, start, stop, restart } = useTypewriter();
  return (
    <div className="h-[420px] overflow-hidden rounded-xl border border-solid border-border bg-background">
      <MessageScroller
        header={
          <div className="flex items-center justify-between border-0 border-b border-solid border-border px-4 py-2.5">
            <ScrollerStatusBar streaming={streaming} />
            <div className="flex items-center gap-1.5">
              <ControlButton onClick={streaming ? stop : start}>
                {streaming ? <Pause className="size-3" /> : <Play className="size-3" />}
                {streaming ? "暂停" : "继续"}
              </ControlButton>
              <ControlButton onClick={restart}>
                <RotateCcw className="size-3" />
                重新生成
              </ControlButton>
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-4 px-4 py-4">
          <div className="flex justify-end" data-turn>
            <div className="max-w-[78%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-sm text-primary-foreground">
              分析一下上周大促压测中结算链路超时的根因，给个整改优先级。
            </div>
          </div>
          <div className="flex justify-start" data-turn>
            <div className="max-w-[86%] rounded-2xl rounded-bl-md border border-solid border-border bg-muted/60 px-3.5 py-2.5 text-sm leading-relaxed text-foreground">
              {text}
              {streaming && (
                <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-foreground/70 align-middle" />
              )}
            </div>
          </div>
        </div>
        <MessageScrollerButton />
      </MessageScroller>
    </div>
  );
}

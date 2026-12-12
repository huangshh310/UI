"use client";

/**
 * 示例：StreamText 的流式平滑揭示。
 * 以真实网络 delta 的块状节奏（每次 3-11 个字符、间隔 60-140ms 抖动）推送文本，
 * StreamText 将其匀速化并逐词淡入——输入越顿挫，平滑收益越直观。
 */
import { StreamText } from "@matt-ui/ui";
import { useCallback, useEffect, useState } from "react";

const FULL_TEXT =
  "流式响应已经整理完成。StreamText 会把网络块状到达的 delta 匀速展开，keeping every word aligned to its boundary，中文则逐字顺滑揭示，结束后立即吸附全文，不拖尾。";

/** 模拟真实网络的块状 delta：长度与间隔都带抖动，顿挫感越强平滑收益越直观 */
const useChunkedStream = (source: string, playing: boolean) => {
  const [text, setText] = useState("");
  useEffect(() => {
    if (!playing) return;
    let cursor = 0;
    let timer = 0;
    const push = () => {
      const size = 3 + Math.floor(Math.random() * 9);
      cursor = Math.min(cursor + size, source.length);
      setText(source.slice(0, cursor));
      if (cursor < source.length) {
        timer = window.setTimeout(push, 60 + Math.random() * 80);
      }
    };
    timer = window.setTimeout(push, 240);
    return () => window.clearTimeout(timer);
  }, [source, playing]);
  return { text, done: text.length >= source.length };
};

export default function StreamTextBasicDemo() {
  // 初始即为第一轮开播；重播仅递增轮次，推送 effect 随 round 重跑从头开始
  const [round, setRound] = useState(1);
  const { text, done } = useChunkedStream(FULL_TEXT, round > 0);

  const restart = useCallback(() => setRound((n) => n + 1), []);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div
        key={round}
        className="rounded-xl border border-solid border-border bg-card p-5 shadow-xs dark:border-white/10"
      >
        <p className="m-0 font-sans text-sm leading-7 text-foreground">
          <StreamText text={text} streaming={!done} showCursor fade />
        </p>
        <div className="mt-3 flex items-center gap-2">
          <span
            className={
              done
                ? "inline-flex h-5 items-center rounded-full border border-solid border-border px-2 font-sans text-[10px] font-medium text-muted-foreground dark:border-white/10"
                : "inline-flex h-5 items-center gap-1.5 rounded-full border border-solid border-border px-2 font-sans text-[10px] font-medium text-foreground dark:border-white/10"
            }
          >
            {!done && (
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-500 motion-reduce:animate-none" />
            )}
            {done ? `完成 · ${FULL_TEXT.length} 字` : "流式输入中 · delta 块状到达"}
          </span>
        </div>
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={restart}
          className="h-8 cursor-pointer rounded-lg border border-solid border-border bg-card px-3 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset dark:border-white/10"
        >
          重播流式输出
        </button>
      </div>
    </div>
  );
}

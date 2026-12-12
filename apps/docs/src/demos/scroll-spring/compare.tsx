"use client";

/**
 * 示例：ScrollSpring 与二元贴底的对照实验。
 * 同一份 token 流同时灌进两个面板：左侧弹簧跟随（连续滑行、尾随窗口最多 32px），
 * 右侧每次更新瞬间吸底（一顿一顿）。对比观察流式阅读的运动质量差异。
 */
import { ScrollSpring } from "@matt-ui/ui";
import { useEffect, useRef, useState } from "react";

const TOKENS =
  "正在分析组件的渲染性能瓶颈，发现每次流式更新都触发全量重渲染。建议把热路径的状态写入改为 ref 直写 DOM，配合 ResizeObserver 批处理测量，可以把每秒的渲染次数从 60 降到 2。".split(
    "",
  );

/** 环形 token 流：按不均匀节奏把文字追加到最后一行，行满换行 */
const useTokenStream = (playing: boolean) => {
  const [lines, setLines] = useState<string[]>([]);
  useEffect(() => {
    if (!playing) return;
    let cursor = 0;
    const timer = window.setInterval(() => {
      const size = 3 + Math.floor(Math.random() * 4);
      let chunk = "";
      for (let i = 0; i < size; i++) {
        chunk += TOKENS[cursor % TOKENS.length] ?? "";
        cursor += 1;
      }
      setLines((prev) => {
        // 空数组时 next[-1] 赋值不会添加元素，必须先落第一行
        const next = prev.length > 0 ? [...prev] : [""];
        const last = (next[next.length - 1] ?? "") + chunk;
        next[next.length - 1] = last;
        // 每行写满 26 字左右换行，制造持续的内容增长
        if (last.length >= 26) next.push("");
        return next.slice(-40);
      });
    }, 120);
    return () => window.clearInterval(timer);
  }, [playing]);
  return lines;
};

/** 普通容器：每次内容更新瞬间吸底（二元贴底） */
const SnapScroller = ({ lines }: { lines: string[] }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver !== "function") return;
    // 内容高度一变就瞬间吸底：与弹簧的滑行形成肉眼可辨的对照
    const observer = new ResizeObserver(() => {
      el.scrollTop = el.scrollHeight;
    });
    for (const child of Array.from(el.children)) observer.observe(child);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className="h-56 overflow-y-auto overscroll-contain rounded-xl border border-solid border-border/80 bg-card p-3 dark:border-white/10"
    >
      {lines.map((line, i) => (
        <p key={i} className="min-h-5 font-mono text-xs leading-5 text-foreground/85">
          {line}
        </p>
      ))}
    </div>
  );
};

export default function ScrollSpringCompareDemo() {
  const [playing, setPlaying] = useState(false);
  const lines = useTokenStream(playing);

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-3">
      <div className="grid w-full grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-foreground">ScrollSpring 弹簧跟随</span>
          <ScrollSpring className="h-56 rounded-xl border border-solid border-border/80 bg-card p-3 dark:border-white/10">
            {lines.map((line, i) => (
              <p key={i} className="min-h-5 font-mono text-xs leading-5 text-foreground/85">
                {line}
              </p>
            ))}
          </ScrollSpring>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-foreground">二元贴底（瞬间吸底）</span>
          <SnapScroller lines={lines} />
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPlaying((v) => !v)}
        className="cursor-pointer rounded-full border border-solid border-border/85 bg-card px-3.5 py-1.5 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/70 dark:border-white/12"
      >
        {playing ? "暂停流式输出" : "开始流式输出"}
      </button>
    </div>
  );
}

"use client";

/**
 * 示例：useScrollSpring hook 形态——自定义滚动区与回底按钮。
 * 向上滚动解绑跟随（弹簧停止），右下角浮出「回到底部」按钮；
 * 点击立即贴底并重新绑定。模拟长回复一次性灌入，观察弹簧的爆发追赶。
 */
import { useScrollSpring } from "@matt-ui/ui";
import { ArrowDown } from "lucide-react";
import { useRef, useState } from "react";

const LONG_REPLY = Array.from(
  { length: 30 },
  (_, i) => `第 ${i + 1} 段：流式输出继续推进，弹簧以学到的速率滑行，稳态读起来是一次连续滑动。`,
);

/** 解绑期间浮出的回底按钮：居中吸附滚动区底部，带未读计数徽标 */
const JumpBackButton = ({ unread, onClick }: { unread: number; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="absolute bottom-3 left-1/2 inline-flex h-8 -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border bg-popover/95 px-3.5 font-sans text-xs font-medium text-popover-foreground shadow-md backdrop-blur-md transition-colors hover:border-foreground/25 dark:border-white/15"
  >
    <ArrowDown className="size-3.5" aria-hidden />
    回到底部
    {unread > 0 && (
      <span className="inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-primary-foreground">
        {unread}
      </span>
    )}
  </button>
);

export default function ScrollSpringCustomDemo() {
  // ref 在组件层创建并注入 hook：React 写入、弹簧读取，职责互不越界
  const viewportRef = useRef<HTMLElement | null>(null);
  const spring = useScrollSpring({ ref: viewportRef });
  const [lines, setLines] = useState<string[]>([
    "第一条回复已经就位。点击「灌入长回复」观察爆发式增长的弹簧追赶。",
  ]);
  const [unread, setUnread] = useState(0);

  const pour = () => {
    setLines((prev) => [...prev, ...LONG_REPLY]);
    if (!spring.following) setUnread((n) => n + LONG_REPLY.length);
  };

  const backToBottom = () => {
    spring.scrollToBottom();
    setUnread(0);
  };

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <div className="relative w-full">
        <div
          ref={viewportRef as React.RefObject<HTMLDivElement>}
          className="h-56 overflow-y-auto overscroll-contain rounded-xl border border-solid border-border/80 bg-card p-3 outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset dark:border-white/10"
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动容器必须可键盘聚焦
          tabIndex={0}
        >
          {lines.map((line, i) => (
            <p key={i} className="py-0.5 text-xs leading-5 text-foreground/85">
              {line}
            </p>
          ))}
        </div>
        {!spring.following && <JumpBackButton unread={unread} onClick={backToBottom} />}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={pour}
          className="cursor-pointer rounded-full border border-solid border-border/85 bg-card px-3.5 py-1.5 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/70 dark:border-white/12"
        >
          灌入长回复
        </button>
        <span className="font-mono text-[11px] text-muted-foreground">
          following: {String(spring.following)}
        </span>
      </div>
    </div>
  );
}

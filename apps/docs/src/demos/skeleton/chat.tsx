"use client";

import { Skeleton } from "@matt-ui/ui";

const IncomingBubble = ({ wide }: { wide?: boolean }) => (
  <div className="flex items-end gap-2.5">
    <Skeleton shape="circle" className="size-7 shrink-0" />
    <div className="flex flex-col gap-1.5 rounded-2xl rounded-bl-sm border border-solid border-border/70 bg-card p-3">
      <Skeleton variant="shimmer" className={wide ? "h-3 w-52" : "h-3 w-32"} />
      {wide && <Skeleton variant="shimmer" className="h-3 w-40" />}
    </div>
  </div>
);

/** 对话线程加载：来向气泡带头像与昵称行，去向气泡右对齐。 */
export default function SkeletonChatDemo() {
  return (
    <output
      aria-busy="true"
      aria-label="正在加载对话记录"
      className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-solid border-border bg-card p-4"
    >
      <IncomingBubble wide />
      <IncomingBubble />
      <div className="flex justify-end">
        <div className="rounded-2xl rounded-br-sm border border-solid border-border/70 bg-secondary/50 p-3 dark:bg-white/[0.04]">
          <Skeleton variant="shimmer" className="h-3 w-36" />
        </div>
      </div>
      <div className="flex items-center gap-2.5 border-t border-solid border-border/60 pt-3">
        <Skeleton shape="rounded" variant="pulse" className="h-9 flex-1" />
        <Skeleton shape="rounded" variant="pulse" className="size-9 shrink-0" />
      </div>
    </output>
  );
}

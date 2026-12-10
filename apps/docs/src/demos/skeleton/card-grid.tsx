"use client";

import { Skeleton } from "@matt-ui/ui";

const MediaCard = () => (
  <div className="flex flex-col gap-2.5 rounded-2xl border border-solid border-border/70 bg-card p-3">
    <Skeleton variant="shimmer" className="aspect-video w-full rounded-xl" />
    <Skeleton variant="shimmer" className="h-3.5 w-3/5" />
    <Skeleton variant="pulse" className="h-3 w-4/5" />
    <div className="flex items-center justify-between pt-1">
      <Skeleton variant="pulse" className="h-7 w-16 rounded-lg" />
      <Skeleton shape="circle" variant="pulse" className="size-7" />
    </div>
  </div>
);

/** 媒体卡片网格加载：16:9 封面、标题行与操作区骨架。 */
export default function SkeletonCardGridDemo() {
  return (
    <output
      aria-busy="true"
      aria-label="正在加载媒体库"
      className="grid w-full max-w-xl grid-cols-2 gap-3.5"
    >
      {[0, 1, 2, 3].map((card) => (
        <MediaCard key={card} />
      ))}
    </output>
  );
}

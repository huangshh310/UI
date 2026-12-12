"use client";

/**
 * 示例：StreamText 的非流式与降级语义。
 * 非流式（或历史消息）永远直出原文，绝不重播打字机；
 * fade={false} 时保留匀速揭示节奏、但不播放逐词淡入。
 */
import { StreamText } from "@matt-ui/ui";

export default function StreamTextModesDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      {[
        {
          label: "非流式历史消息 · 直出全文",
          node: (
            <StreamText
              streaming={false}
              text="已经完成的历史回复：直接进入视野，不重播逐词动画。"
            />
          ),
        },
        {
          label: "fade 关闭 · 纯节奏揭示",
          node: (
            <StreamText
              streaming
              text="节奏仍然匀速平滑，但新词静默落位，不做淡入上浮。"
              fade={false}
            />
          ),
        },
        {
          label: "内联混排 · 与正文同一行",
          node: (
            <span>
              结论先行：
              <StreamText streaming={false} text="可以直接内联在任何句子里" />
              ，不影响排版基线。
            </span>
          ),
        },
      ].map((row) => (
        <div
          key={row.label}
          className="rounded-xl border border-solid border-border bg-card p-4 shadow-xs dark:border-white/10"
        >
          <div className="mb-2 font-sans text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            {row.label}
          </div>
          <p className="m-0 font-sans text-sm leading-7 text-foreground">{row.node}</p>
        </div>
      ))}
    </div>
  );
}

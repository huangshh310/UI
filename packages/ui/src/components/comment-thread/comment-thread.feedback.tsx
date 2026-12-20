"use client";

/**
 * 线程的默认空状态、智能体输入中状态与进场关键帧。
 */
import { MessageCircle } from "lucide-react";
import { CommentThreadAuthorLine, CommentThreadAvatar } from "./comment-thread.avatar.js";
import type { CommentThreadAuthor, CommentThreadLabels } from "./comment-thread.types.js";

export const CommentThreadThinking = ({
  assistant,
  labels,
}: {
  assistant: CommentThreadAuthor;
  labels: CommentThreadLabels;
}) => (
  <article className="flex min-w-0 shrink-0 gap-2" data-slot="comment-thread-thinking">
    <CommentThreadAvatar author={assistant} />
    <div className="min-w-0 flex-1">
      <CommentThreadAuthorLine author={assistant} time={labels.typing} />
      <div
        aria-hidden="true"
        className="mt-1.5 inline-flex h-7 items-center gap-1 rounded-full bg-secondary px-3"
      >
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className="size-1.5 rounded-full bg-muted-foreground/70 motion-safe:animate-[matt-comment-thread-dot_1.2s_ease-in-out_infinite]"
            style={{ animationDelay: `${index * 140}ms` }}
          />
        ))}
      </div>
      <span className="sr-only">{labels.typingAnnouncement}</span>
    </div>
  </article>
);

export const CommentThreadEmpty = ({ label }: { label: string }) => (
  <div className="flex flex-col items-center gap-2 px-4 text-center">
    <span className="grid size-9 place-items-center rounded-full bg-secondary text-muted-foreground">
      <MessageCircle aria-hidden="true" className="size-4" />
    </span>
    <p className="m-0 text-xs text-muted-foreground">{label}</p>
  </div>
);

/** 进入与输入中的关键帧；进入动画由 motion-safe 控制，用户偏好减少动态时不会挂载 */
export const CommentThreadMotion = () => (
  <style>{`
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-comment-thread-enter {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes matt-comment-thread-dot {
    0%, 80%, 100% { opacity: 0.25; transform: translateY(0); }
    40% { opacity: 1; transform: translateY(-2px); }
  }
}
`}</style>
);

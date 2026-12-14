"use client";

/**
 * 评论线程的头像与作者行：智能体使用信号色四芒星，用户使用首字母；
 * 头像地址只放行 http(s) 与相对路径，加载失败时回退。
 */
import { cn } from "@matt-ui/utils";
import { useState } from "react";
import type { ReactNode } from "react";
import type { CommentThreadAuthor } from "./comment-thread.types.js";

/** 四芒星：内凹的星形轮廓，供智能体头像使用 */
const AssistantSpark = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className={cn("size-3", className)}
    fill="currentColor"
  >
    <path d="M12 2c.7 4.5 3 6.8 7.5 7.5-4.5.7-6.8 3-7.5 7.5-.7-4.5-3-6.8-7.5-7.5C9 8.8 11.3 6.5 12 2Z" />
  </svg>
);

const safeAvatarSource = (value: string) => {
  try {
    const url = new URL(value, "https://matt-ui.invalid/");
    return url.protocol === "http:" || url.protocol === "https:" ? value : null;
  } catch {
    return null;
  }
};

export const CommentThreadAvatar = ({ author }: { author: CommentThreadAuthor }) => {
  const [failed, setFailed] = useState(false);
  const source = author.avatarUrl ? safeAvatarSource(author.avatarUrl) : null;
  const base =
    "inline-flex size-5 shrink-0 select-none items-center justify-center overflow-hidden rounded-full";

  if (author.avatar) {
    return (
      <span aria-hidden="true" className={base}>
        {author.avatar}
      </span>
    );
  }
  if (source && !failed) {
    return (
      <img
        src={source}
        alt=""
        width={20}
        height={20}
        loading="lazy"
        onError={() => setFailed(true)}
        className={cn(base, "object-cover ring-1 ring-border")}
      />
    );
  }
  if (author.kind === "agent") {
    return (
      <span aria-hidden="true" className={cn(base, "bg-signal text-signal-foreground")}>
        <AssistantSpark className="size-3.5" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(base, "bg-secondary text-[10px] font-semibold text-foreground")}
    >
      {Array.from(author.name.trim())[0]?.toUpperCase() ?? "?"}
    </span>
  );
};

export const CommentThreadAuthorLine = ({
  author,
  time,
  dateTime,
  children,
}: {
  author: CommentThreadAuthor;
  time?: string;
  dateTime?: string;
  children?: ReactNode;
}) => (
  <div className="relative flex min-h-5 min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
    <span className="max-w-full truncate font-medium text-foreground">{author.name}</span>
    {author.role && (
      <span className="max-w-full truncate text-xs text-muted-foreground">{author.role}</span>
    )}
    {(time || children) && (
      <span className="ml-auto flex min-w-0 items-center gap-1">
        {time &&
          (dateTime ? (
            <time dateTime={dateTime} className="text-[12px] tabular-nums text-muted-foreground">
              {time}
            </time>
          ) : (
            <span className="text-[12px] tabular-nums text-muted-foreground">{time}</span>
          ))}
        {children}
      </span>
    )}
  </div>
);

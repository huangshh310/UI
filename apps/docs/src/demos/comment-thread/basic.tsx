"use client";

import { CommentThread } from "@matt-ui/ui";
import type { CommentThreadAuthor, CommentThreadMessage } from "@matt-ui/ui";
import { useState } from "react";

const ATLAS: CommentThreadAuthor = {
  name: "Atlas",
  kind: "agent",
  avatarUrl: "/demos/comment-thread/atlas.svg",
};

const INITIAL_MESSAGES: CommentThreadMessage[] = [
  {
    id: "pricing",
    author: { name: "林若晴", avatarUrl: "/demos/comment-thread/lena.jpg" },
    time: "3 分钟前",
    body: "`/edit` 把定价页里所有的「客户」改成「会员」，包括套餐对比表里的文案。",
  },
  {
    id: "report",
    author: ATLAS,
    time: "1 分钟前",
    body: null,
    status: "done",
    statusLabel: "编辑已完成",
    details: ["已更新 3 个区域的 12 处文案", "保留了「客户支持」这个栏目名", "服务条款页未改动"],
  },
];

async function reply(body: string): Promise<CommentThreadMessage> {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  return {
    id: `atlas-${Date.now()}`,
    author: ATLAS,
    body: body.includes("页脚")
      ? "页脚的「客户支持」是栏目名，已保留原文。"
      : "定价页和套餐对比表都已更新。展开「编辑已完成」可以查看改动。",
  };
}

export default function CommentThreadBasicDemo() {
  const [closed, setClosed] = useState(false);
  return (
    <div className="grid w-full min-w-0 max-w-[420px] place-items-center max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:shrink-0">
      <div hidden={closed} className="w-full min-w-0">
        <CommentThread
          initialMessages={INITIAL_MESSAGES}
          assistant={ATLAS}
          replyPlaceholder="回复或问 @Atlas…"
          onReply={reply}
          onClose={() => setClosed(true)}
        />
      </div>
      {closed && (
        <button
          type="button"
          onClick={() => setClosed(false)}
          className="cursor-pointer rounded-md bg-card px-4 py-3 text-sm text-foreground shadow-sm ring-1 ring-border hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
        >
          重新打开评论
        </button>
      )}
    </div>
  );
}

"use client";

import { CommentThread } from "@matt-ui/ui";
import type { CommentThreadMessage } from "@matt-ui/ui";
import { useState } from "react";

const MESSAGES: CommentThreadMessage[] = [
  {
    id: "request",
    author: { name: "林若晴", role: "产品", avatarUrl: "/demos/comment-thread/lena.jpg" },
    time: "3 分钟前",
    body: "@Atlas 页脚里的「客户支持」也需要改吗？",
  },
  {
    id: "answer",
    author: {
      name: "Atlas",
      role: "助理",
      kind: "agent",
      avatarUrl: "/demos/comment-thread/atlas.svg",
    },
    time: "2 分钟前",
    body: "建议保留。这里指的是帮助中心的栏目名称。",
    reactions: [
      { emoji: "👍", count: 2, mine: true },
      { emoji: "🎉", count: 1 },
    ],
  },
  {
    id: "approval",
    author: { name: "陈安", role: "设计" },
    time: "刚刚",
    quote: {
      messageId: "answer",
      author: "Atlas",
      excerpt: "建议保留。这里指的是帮助中心的栏目名称。",
    },
    body: "同意，这样也和导航里的名称一致。",
  },
];

export default function CommentThreadCollaborationDemo() {
  const [resolved, setResolved] = useState(false);
  return (
    <CommentThread
      className="max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:shrink-0"
      title="定价页文案"
      initialMessages={MESSAGES}
      onResolveChange={setResolved}
      replyPlaceholder={resolved ? "补充一条评论…" : "参与讨论…"}
    />
  );
}

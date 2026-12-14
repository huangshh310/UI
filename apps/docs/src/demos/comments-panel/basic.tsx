"use client";

/**
 * 示例：定价页评论浮窗。支持筛选、排序、运行 /edit、逐条解决与关闭重开。
 */
import { CommentsPanel } from "@matt-ui/ui";
import type { CommentsPanelAuthor, CommentsPanelComment } from "@matt-ui/ui";
import { useState } from "react";

const CURRENT_USER: CommentsPanelAuthor = {
  name: "许然",
  avatarUrl: "/demos/comments-panel/noah.jpg",
};

const COMMENTS: CommentsPanelComment[] = [
  {
    id: "edit-1",
    author: { name: "林若晴", avatarUrl: "/demos/comments-panel/mara.jpg" },
    time: "3 分钟前",
    createdAt: Date.parse("2026-12-14T04:10:00Z"),
    text: "/Edit 把定价页里所有的「客户」改成「会员」，包括套餐对比表。",
  },
  {
    id: "question-1",
    author: { name: "周屿", avatarUrl: "/demos/comments-panel/jonas.jpg" },
    time: "6 分钟前",
    createdAt: Date.parse("2026-12-14T04:07:00Z"),
    text: "要不要在首屏也提一下发布折扣？",
  },
  {
    id: "comment-1",
    author: { name: "陈安", avatarUrl: "/demos/comments-panel/lena.jpg" },
    time: "9 分钟前",
    createdAt: Date.parse("2026-12-14T04:04:00Z"),
    text: "新版插画在手机上看起来很好。",
  },
  {
    id: "edit-2",
    author: { name: "何言", avatarUrl: "/demos/comments-panel/theo.jpg" },
    time: "12 分钟前",
    createdAt: Date.parse("2026-12-14T04:01:00Z"),
    text: "/Edit 把每个常见问题答案压缩到两句话。",
  },
  {
    id: "question-2",
    author: { name: "苏芮", avatarUrl: "/demos/comments-panel/sofia.jpg" },
    time: "15 分钟前",
    createdAt: Date.parse("2026-12-14T03:58:00Z"),
    text: "周五之前能上线吗？",
  },
];

async function runEdit() {
  await new Promise((resolve) => setTimeout(resolve, 1200));
}

async function undoEdit() {
  await new Promise((resolve) => setTimeout(resolve, 350));
}

export default function CommentsPanelBasicDemo() {
  const [closed, setClosed] = useState(false);

  return (
    <div className="grid w-full min-w-0 max-w-[400px] place-items-center max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:shrink-0">
      <div hidden={closed} className="w-full min-w-0">
        <CommentsPanel
          comments={COMMENTS}
          currentUser={CURRENT_USER}
          onRunEdit={runEdit}
          onUndoEdit={undoEdit}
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

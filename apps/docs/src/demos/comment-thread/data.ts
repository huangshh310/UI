/**
 * CommentThread 示例数据。正式组件不内置任何消息，这里的数据只服务于展示站示例。
 */
import type { CommentThreadAuthor, CommentThreadMessage } from "@matt-ui/ui";

export const ATLAS: CommentThreadAuthor = {
  name: "Atlas",
  kind: "agent",
  avatarUrl: "/demos/comment-thread/atlas.svg",
};

export const ME: CommentThreadAuthor = { name: "许然", kind: "user" };

export const EDIT_THREAD: CommentThreadMessage[] = [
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

export const DISCUSSION: CommentThreadMessage[] = [
  {
    id: "request",
    author: { name: "林若晴", role: "产品", avatarUrl: "/demos/comment-thread/lena.jpg" },
    time: "3 分钟前",
    body: "@Atlas 页脚里的「客户支持」也需要改吗？",
  },
  {
    id: "answer",
    author: { ...ATLAS, role: "助理" },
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

/** 模拟助理接口：延迟后返回一条回复 */
export async function askAssistant(body: string): Promise<CommentThreadMessage> {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  return {
    id: `atlas-${Date.now()}`,
    author: ATLAS,
    createdAt: Date.now(),
    body: body.includes("页脚")
      ? "页脚的「客户支持」是栏目名，已保留原文。"
      : "定价页和套餐对比表都已更新。展开「编辑已完成」可以查看改动。",
  };
}

/** 评论服务返回的原始结构，字段命名由后端决定 */
export interface ReviewApiComment {
  comment_id: string;
  user: { display_name: string; is_bot: boolean };
  content: string;
  posted_at: string;
  likes: number;
}

export const REVIEW_API_RESPONSE: ReviewApiComment[] = [
  {
    comment_id: "c-901",
    user: { display_name: "周屿", is_bot: false },
    content: "首屏的价格对比是否需要加上年付折扣？",
    posted_at: "2026-12-18T08:20:00Z",
    likes: 3,
  },
  {
    comment_id: "c-902",
    user: { display_name: "Atlas", is_bot: true },
    content: "可以，年付套餐目前有 17% 的折扣，我已在对比表下方补充说明。",
    posted_at: "2026-12-18T08:24:00Z",
    likes: 1,
  },
];

export const toThreadMessages = (rows: ReviewApiComment[]): CommentThreadMessage[] =>
  rows.map((row) => ({
    id: row.comment_id,
    author: { name: row.user.display_name, kind: row.user.is_bot ? "agent" : "user" },
    createdAt: Date.parse(row.posted_at),
    body: row.content,
    reactions: row.likes > 0 ? [{ emoji: "👍", count: row.likes }] : undefined,
  }));

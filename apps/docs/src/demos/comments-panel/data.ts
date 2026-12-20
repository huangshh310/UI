/**
 * CommentsPanel 示例数据。正式组件不内置任何评论，这里的数据只服务于展示站示例。
 */
import type { CommentsPanelAuthor, CommentsPanelComment } from "@matt-ui/ui";

export const CURRENT_USER: CommentsPanelAuthor = {
  name: "许然",
  avatarUrl: "/demos/comments-panel/noah.jpg",
};

export const COMMENTS: CommentsPanelComment[] = [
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

/** 模拟编辑服务：延迟后完成 */
export async function applyEditRequest() {
  await new Promise((resolve) => setTimeout(resolve, 1200));
}

/** 评论服务返回的原始结构，字段命名由后端决定 */
export interface DocCommentRecord {
  uuid: string;
  creator: { full_name: string; photo?: string };
  message: string;
  created: string;
  state: "open" | "done";
}

export const DOC_COMMENTS_RESPONSE: DocCommentRecord[] = [
  {
    uuid: "rec-1",
    creator: { full_name: "周屿", photo: "/demos/comments-panel/jonas.jpg" },
    message: "/edit 把首屏标题缩短到一行。",
    created: "2026-12-18T09:12:00Z",
    state: "open",
  },
  {
    uuid: "rec-2",
    creator: { full_name: "苏芮", photo: "/demos/comments-panel/sofia.jpg" },
    message: "Roadmap 区块要不要放在 FAQ 之前？",
    created: "2026-12-18T09:05:00Z",
    state: "open",
  },
  {
    uuid: "rec-3",
    creator: { full_name: "陈安", photo: "/demos/comments-panel/lena.jpg" },
    message: "配图已经换成新版本。",
    created: "2026-12-18T08:40:00Z",
    state: "done",
  },
];

export const toPanelComments = (records: DocCommentRecord[]): CommentsPanelComment[] =>
  records.map((record) => ({
    id: record.uuid,
    author: { name: record.creator.full_name, avatarUrl: record.creator.photo },
    createdAt: Date.parse(record.created),
    text: record.message,
    resolved: record.state === "done",
  }));

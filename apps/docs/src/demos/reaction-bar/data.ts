import type { ReactionBarItem } from "@matt-ui/ui";

/** 示例数据：一条 AI 回答的反馈计数 */
export const ANSWER_REACTIONS: ReactionBarItem[] = [
  { id: "like", kind: "like", label: "点赞", count: 128 },
  { id: "comment", kind: "comment", label: "评论", count: 24 },
  { id: "repost", kind: "repost", label: "转发", count: 9 },
  { id: "share", kind: "share", label: "分享" },
];

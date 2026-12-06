"use client";

/**
 * MentionComment：评论框输入 @ 时在光标处弹出成员列表并高亮匹配字母，选中后插入正文并更新下方通知头像。
 */
import { UxElement } from "../ux-element/index.js";
import { MENTION_COMMENT_SPEC } from "./mention-comment.data.js";
import type { MentionCommentProps } from "./mention-comment.types.js";

export const MentionComment = (props: MentionCommentProps) => (
  <UxElement spec={MENTION_COMMENT_SPEC} {...props} />
);

"use client";

/**
 * 示例：CommentThread——用户用 `/edit` 命令发起修改，智能体报告执行结果，
 * Details 折叠明细、嵌套回复、底部常驻输入框；发送后模拟智能体自动回执，
 * 右上角 Resolve 可将整个线程淡化为已解决态。
 */
import { useRef, useState } from "react";
import { CommentThread } from "@matt-ui/ui";
import type { CommentThreadItem, CommentThreadReply } from "@matt-ui/ui";

const COMMENT: CommentThreadItem = {
  id: "edit-request",
  author: { name: "林娜", kind: "user", role: "产品经理" },
  time: "3 分钟前",
  body: "`/edit` 把定价页所有的「customers」改成「members」，注意保持大小写一致。",
  status: "done",
  statusLabel: "编辑已完成",
  details: [
    "pricing.tsx:24  customers → members",
    "pricing.tsx:61  customers → members",
    "pricing-hero.tsx:8  Customers → Members",
    "已运行快照测试：3 个用例全部通过",
  ],
  replies: [
    {
      id: "atlas-report",
      author: { name: "Atlas", kind: "agent", role: "智能体" },
      time: "1 分钟前",
      body: "完成——共替换 3 处，快照测试全绿。顺带发现页脚还有一处「customer support」属文案语境，未做替换。",
      replies: [
        {
          id: "lena-ack",
          author: { name: "林娜", kind: "user" },
          time: "刚刚",
          body: "好的，页脚那处保留原样即可。",
        },
      ],
    },
  ],
};

export default function CommentThreadBasicDemo() {
  const [comment, setComment] = useState(COMMENT);
  const pendingTimer = useRef<number | undefined>(undefined);

  // 用户发送回复后，模拟智能体 1.2 秒后自动回执（整段淡入/滑入追加）
  const handleReply = (body: string) => {
    clearTimeout(pendingTimer.current);
    pendingTimer.current = window.setTimeout(() => {
      const reply: CommentThreadReply = {
        id: `auto-${Date.now()}`,
        author: { name: "Atlas", kind: "agent", role: "智能体" },
        time: "刚刚",
        body:
          body.includes("?") || body.includes("？")
            ? "好的，我来确认一下——这条修改只影响定价页，不会波及控制台文案。"
            : "收到，我会在下次同步时一并处理。",
      };
      setComment((prev) => ({ ...prev, replies: [...(prev.replies ?? []), reply] }));
    }, 1200);
  };

  return (
    <CommentThread
      className="max-w-xl"
      comment={comment}
      replyPlaceholder="回复，或 @ 提及 Atlas…"
      onReply={handleReply}
      onResolveChange={() => {}}
    />
  );
}

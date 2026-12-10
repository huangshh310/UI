"use client";

/**
 * 示例：Message 回复操作——重新生成在两份草稿间循环切换、复制翻转反馈、点赞点踩互斥 toggle，
 * 用户侧展示已读回执。
 */
import {
  Message,
  MessageAction,
  MessageActions,
  MessageBranch,
  MessageBranchContent,
  MessageBranchSelector,
  MessageContent,
  MessageReceipt,
} from "@matt-ui/ui";
import { Copy, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";

const DRAFTS = [
  "建议把结算链路的库存扣减改造成分片库存桶：按仓库维度拆热点行，峰值写冲突能压掉一个数量级，改动范围可控且不需要上下游配合。",
  "优先做支付确认的事件驱动改造：同步调用改成最终一致性，峰值写放大直接降 40%，同时还能顺带解耦库存服务的部署节奏。",
];

type Vote = "up" | "down" | null;

const VoteActions = ({ text }: { text: string }) => {
  const [vote, setVote] = useState<Vote>(null);
  return (
    <MessageActions revealOnHover>
      <MessageBranchSelector />
      <MessageAction label="复制回复" copyText={text}>
        <Copy aria-hidden="true" className="size-3.5" />
      </MessageAction>
      <MessageAction
        label="赞同回复"
        active={vote === "up"}
        onClick={() => setVote((prev) => (prev === "up" ? null : "up"))}
      >
        <ThumbsUp aria-hidden="true" className="size-3.5" />
      </MessageAction>
      <MessageAction
        label="反对回复"
        tone="destructive"
        active={vote === "down"}
        onClick={() => setVote((prev) => (prev === "down" ? null : "down"))}
      >
        <ThumbsDown aria-hidden="true" className="size-3.5" />
      </MessageAction>
    </MessageActions>
  );
};

export default function MessageReplyActionsDemo() {
  const [branch, setBranch] = useState(0);
  return (
    <div className="flex flex-col gap-6 px-2 py-4">
      <Message from="user">
        <MessageContent>压测里结算链路超时最严重，先改哪一处收益最大？</MessageContent>
        <MessageReceipt status="read" time="14:22" />
      </Message>
      <Message from="assistant" author="Matt AI" model="Matt Pro 4" timestamp="14:22">
        <MessageBranch branch={branch} onBranchChange={setBranch}>
          <MessageBranchContent>
            {DRAFTS.map((draft) => (
              <div key={draft.slice(0, 8)}>
                <MessageContent>{draft}</MessageContent>
                <VoteActions text={draft} />
              </div>
            ))}
          </MessageBranchContent>
        </MessageBranch>
        <MessageActions>
          <MessageAction label="重新生成" onClick={() => setBranch((branch + 1) % DRAFTS.length)}>
            <RotateCcw aria-hidden="true" className="size-3.5" />
          </MessageAction>
        </MessageActions>
      </Message>
    </div>
  );
}

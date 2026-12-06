"use client";

/**
 * 示例：Message C 端柔和气泡、无框编辑正文、多版本分支切换与原位编辑。
 */
import {
  Message,
  MessageAction,
  MessageActions,
  MessageBranch,
  MessageBranchContent,
  MessageBranchSelector,
  MessageContent,
  MessageEditForm,
} from "@matt-ui/ui";
import { Copy, Pencil, RefreshCw, ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";

const UserEditableTurn = () => {
  const [userText, setUserText] = useState("周六想去东京代官山逛半天，怎么安排节奏比较松弛？");
  const [editing, setEditing] = useState(false);

  return (
    <Message from="user" timestamp="14:20">
      {editing ? (
        <MessageEditForm
          defaultValue={userText}
          onCancel={() => setEditing(false)}
          onSave={(next) => {
            setUserText(next);
            setEditing(false);
          }}
        />
      ) : (
        <>
          <MessageContent>{userText}</MessageContent>
          <MessageActions revealOnHover>
            <MessageAction label="编辑提问" onClick={() => setEditing(true)}>
              <Pencil aria-hidden="true" className="size-3.5" />
            </MessageAction>
          </MessageActions>
        </>
      )}
    </Message>
  );
};

export default function MessageBasicDemo() {
  const [vote, setVote] = useState<"up" | "down" | null>(null);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      <UserEditableTurn />
      <Message from="assistant" author="Matt AI" model="Claude Sonnet 4.5" timestamp="14:20">
        <MessageBranch>
          <MessageBranchContent>
            <MessageContent key="v1">
              上午 10:30 从茑屋书店起步，先在二楼 Anjin 喝杯咖啡翻翻建筑杂志；中午步行 6 分钟到 Ivy
              Place 吃早午餐，下午沿着旧山手通慢逛独立买手店与陶艺画廊，傍晚顺路去中目黑河畔看日落。
            </MessageContent>
            <MessageContent key="v2">
              如果你想完全避开热门排队点，可以把早午餐换到代官山站南侧的社区烘焙坊，下午去旧朝仓家住宅看庭园绿意，整段步行不到
              3 公里，节奏非常舒服。
            </MessageContent>
          </MessageBranchContent>
          <MessageActions>
            <MessageAction
              label="复制回复"
              copyText="上午 10:30 从茑屋书店起步，先在二楼 Anjin 喝杯咖啡，中午步行到 Ivy Place，下午沿旧山手通逛买手店。"
            >
              <Copy aria-hidden="true" className="size-3.5" />
            </MessageAction>
            <MessageAction
              label="赞同回复"
              active={vote === "up"}
              onClick={() => setVote(vote === "up" ? null : "up")}
            >
              <ThumbsUp aria-hidden="true" className="size-3.5" />
            </MessageAction>
            <MessageAction
              label="改进回复"
              active={vote === "down"}
              onClick={() => setVote(vote === "down" ? null : "down")}
            >
              <ThumbsDown aria-hidden="true" className="size-3.5" />
            </MessageAction>
            <MessageAction label="重新生成">
              <RefreshCw aria-hidden="true" className="size-3.5" />
            </MessageAction>
            <MessageBranchSelector />
          </MessageActions>
        </MessageBranch>
      </Message>
    </div>
  );
}

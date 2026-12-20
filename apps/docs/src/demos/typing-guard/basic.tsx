"use client";

/**
 * 示例：TypingGuard 的基本用法——输入时扣住审批请求。
 * 点击「模拟审批请求到达」后：
 * - 输入框闲置时：审批卡立即出现；
 * - 正在输入时：审批卡被扣住，只显示一行提示，停笔 1.5s / 失焦 / 发送后释放。
 */
import { TypingGuardOutlet, useTypingGuard } from "@matt-ui/ui";
import { ShieldAlert } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { type ApprovalRequestDemoItem, createApprovalRequest } from "./data";

const BUTTON_CLASS =
  "cursor-pointer rounded-full border border-solid border-border/85 bg-card px-3 py-1 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/70 dark:border-white/12";

/** 单条审批请求卡片：允许/拒绝后从列表移除 */
const ApprovalCard = ({
  item,
  onResolve,
}: {
  item: ApprovalRequestDemoItem;
  onResolve: (id: string) => void;
}) => (
  <div className="flex items-center justify-between gap-3 rounded-xl border border-solid border-warning/30 bg-warning/8 px-3 py-2.5">
    <div className="flex min-w-0 items-center gap-2">
      <ShieldAlert aria-hidden="true" className="size-4 shrink-0 text-warning" />
      <span className="truncate font-sans text-[13px] text-foreground">
        允许执行 {item.command}？（{item.id}）
      </span>
    </div>
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        onClick={() => onResolve(item.id)}
        className="cursor-pointer rounded-md bg-success/15 px-2 py-1 font-sans text-xs font-medium text-success transition-colors hover:bg-success/25"
      >
        允许
      </button>
      <button
        type="button"
        onClick={() => onResolve(item.id)}
        className="cursor-pointer rounded-md bg-destructive/10 px-2 py-1 font-sans text-xs font-medium text-destructive transition-colors hover:bg-destructive/20"
      >
        拒绝
      </button>
    </div>
  </div>
);

export default function TypingGuardBasicDemo() {
  const [requests, setRequests] = useState<ApprovalRequestDemoItem[]>([]);
  const [text, setText] = useState("");
  const seq = useRef(0);
  const requestIds = useMemo(() => requests.map((item) => item.id), [requests]);
  const guard = useTypingGuard({ requestIds });

  const pushRequest = () => {
    seq.current += 1;
    setRequests((prev) => [...prev, createApprovalRequest(seq.current)]);
  };
  const resolve = (id: string) => setRequests((prev) => prev.filter((item) => item.id !== id));
  const send = () => {
    guard.notifySend();
    setText("");
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-3.5">
      <div className="rounded-2xl border border-solid border-border/80 bg-card p-4 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] dark:border-white/10">
        <TypingGuardOutlet heldIds={guard.heldIds}>
          {requests.length > 0 ? (
            <div className="flex flex-col gap-2.5">
              {requests.map((item) => (
                <ApprovalCard key={item.id} item={item} onResolve={resolve} />
              ))}
            </div>
          ) : (
            <p className="font-sans text-[13px] text-muted-foreground">暂无待审批请求</p>
          )}
        </TypingGuardOutlet>
      </div>
      <div className="flex items-center gap-2">
        <input
          {...guard.bind}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="试着在这里输入，然后让请求到达…"
          aria-label="消息输入框"
          className="h-9 min-w-0 flex-1 rounded-xl border border-solid border-border/85 bg-card px-3 font-sans text-[13px] text-foreground outline-none placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring dark:border-white/12"
        />
        <button type="button" onClick={send} className={BUTTON_CLASS}>
          发送
        </button>
      </div>
      <button type="button" onClick={pushRequest} className={`${BUTTON_CLASS} w-fit`}>
        模拟审批请求到达
      </button>
    </div>
  );
}

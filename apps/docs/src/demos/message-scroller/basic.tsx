"use client";

/**
 * 示例：MessageScroller 静态长线程——贴底初始定位、上滚浮现未读归位按钮、回合间跳跃导航。
 */
import { MessageScroller, MessageScrollerButton } from "@matt-ui/ui";
import { THREAD, type Turn } from "./data";

const Bubble = ({ role, text }: { role: Turn["role"]; text: string }) => (
  <div className={`flex ${role === "user" ? "justify-end" : "justify-start"}`}>
    <div
      className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
        role === "user"
          ? "rounded-br-md bg-primary text-primary-foreground"
          : "rounded-bl-md border border-solid border-border bg-muted/60 text-foreground"
      }`}
    >
      {text}
    </div>
  </div>
);

export default function MessageScrollerBasicDemo() {
  return (
    <div className="h-[420px] overflow-hidden rounded-xl border border-solid border-border bg-background">
      <MessageScroller>
        <div className="flex flex-col gap-4 px-4 py-4">
          {THREAD.map((turn) => (
            <div key={turn.id} data-turn>
              <Bubble role={turn.role} text={turn.text} />
            </div>
          ))}
        </div>
        <MessageScrollerButton />
      </MessageScroller>
    </div>
  );
}

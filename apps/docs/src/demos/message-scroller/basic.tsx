"use client";

/**
 * 示例：MessageScroller 静态长线程——贴底初始定位、上滚浮现未读归位按钮、回合间跳跃导航。
 */
import { MessageScroller, MessageScrollerButton } from "@matt-ui/ui";

interface Turn {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const THREAD: Turn[] = [
  { id: "t1", role: "user", text: "帮我梳理一下这周灰度发布的观察重点。" },
  {
    id: "t2",
    role: "assistant",
    text: "建议按三条线观察：一是核心转化漏斗的注册到激活转化，二是服务端 P95 延迟与错误率的分端对比，三是客服工单里关于新交互的反馈聚类。灰度前 48 小时重点盯错误率，之后再读漏斗。",
  },
  { id: "t3", role: "user", text: "错误率告警阈值定多少合适？" },
  {
    id: "t4",
    role: "assistant",
    text: "对照组基线是 0.31%，建议灰度组超过 0.6% 连续 10 分钟就触发回滚预案评审，超过 1% 直接自动暂停放量。阈值太松会漏掉慢性回归。",
  },
  { id: "t5", role: "user", text: "漏斗数据看板按什么维度切片？" },
  {
    id: "t6",
    role: "assistant",
    text: "至少按平台（iOS/Android/Web）、新老用户、渠道来源三维切片。注意灰度组样本量还小的时候别看单日波动，用三日滚动均值判断趋势更稳。",
  },
  { id: "t7", role: "user", text: "客服反馈聚类用什么口径归并？" },
  {
    id: "t8",
    role: "assistant",
    text: "按用户意图归并而不是按关键词。比如「找不到导出入口」「导出按钮去哪了」同属导航迷失类。每天收敛一次 Top5 意图，连续两天上榜的意图直接进入修复排期。",
  },
  { id: "t9", role: "user", text: "周五全量前还需要补哪些检查？" },
  {
    id: "t10",
    role: "assistant",
    text: "三件事：灰度组与对照组的留存差是否收敛到噪声范围内、回滚预案是否做过一次演练、以及全量公告文案是否准备好。建议周四下午开 30 分钟评审会做最终确认。",
  },
];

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

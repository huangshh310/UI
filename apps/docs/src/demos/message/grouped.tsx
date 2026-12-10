"use client";

/**
 * 示例：Message 连续消息分组——同一发送者连续发言时，
 * 首条携带头像与姓名、后续行保留空槽对齐，组末展示回执。
 */
import { Message, MessageContent, MessageReceipt } from "@matt-ui/ui";

const Avatar = ({ initials, tone }: { initials: string; tone: string }) => (
  <span
    aria-hidden="true"
    className={`flex size-7 items-center justify-center rounded-full text-[11px] font-semibold ${tone}`}
  >
    {initials}
  </span>
);

/** 连续分组行：首行带头像姓名，后续行用等宽空槽保持对齐 */
const GroupedRow = ({
  first,
  avatar,
  author,
  children,
}: {
  first?: boolean;
  avatar?: React.ReactNode;
  author?: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-start gap-2.5">
    <span className="flex size-7 shrink-0 items-center justify-center">
      {first ? avatar : null}
    </span>
    <div className="flex min-w-0 flex-col gap-1">
      {first && author && (
        <span className="text-[11px] font-medium text-muted-foreground">{author}</span>
      )}
      {children}
    </div>
  </div>
);

export default function MessageGroupedDemo() {
  return (
    <div className="flex flex-col gap-5 px-2 py-4">
      <div className="flex flex-col gap-1.5">
        <GroupedRow
          first
          avatar={<Avatar initials="林" tone="bg-primary/15 text-primary" />}
          author="林亦舟 · 后端"
        >
          <Message from="user" variant="flat">
            <MessageContent>压测报告我看完了，库存热点结论没问题。</MessageContent>
          </Message>
        </GroupedRow>
        <GroupedRow>
          <Message from="user" variant="flat">
            <MessageContent>不过分片数量建议先按 8 桶起步，别一步到位 64。</MessageContent>
          </Message>
        </GroupedRow>
        <GroupedRow>
          <Message from="user" variant="flat">
            <MessageContent>灰度方案周五前给我一版。</MessageContent>
          </Message>
          <MessageReceipt status="read" time="10:05" />
        </GroupedRow>
      </div>
      <div className="flex flex-col gap-1.5">
        <GroupedRow
          first
          avatar={<Avatar initials="M" tone="bg-signal/20 text-foreground" />}
          author="Matt AI"
        >
          <Message from="assistant" variant="flat" timestamp="10:05">
            <MessageContent>
              收到，8 桶起步更稳妥：热点行的锁等待已经能削掉约
              80%，后续按仓库增长再水平扩桶，不需要停机迁移。
            </MessageContent>
          </Message>
        </GroupedRow>
        <GroupedRow>
          <Message from="assistant" variant="flat" timestamp="10:06">
            <MessageContent>
              灰度方案我按「单仓库先行、48
              小时观察、按错误率自动暂停」三步起草，周四下班前发你评审。
            </MessageContent>
          </Message>
        </GroupedRow>
      </div>
    </div>
  );
}

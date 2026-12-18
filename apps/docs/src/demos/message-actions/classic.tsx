"use client";

import { MessageActions, MessageVersionText, type MessageFeedbackReason } from "@matt-ui/ui";
import { Check, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const AUDIT_VERSIONS = [
  "根因位于结算服务连接池耗尽：慢查询把 95 分位等待时间推高到 4.2 秒。建议先为订单明细表补齐联合索引，再将池上限从 32 调至 64。",
  "压测超时集中在结算服务等待数据库连接阶段（P95 达 4.2s）。优先级最高的改动是为订单明细表增加 (tenant_id, created_at) 联合索引，随后适度扩大连接池容量。",
] as const;

const AUDIT_REASONS: readonly MessageFeedbackReason[] = [
  { id: "missing-source", label: "缺少指标依据" },
  { id: "too-brief", label: "建议过于简略" },
  { id: "wrong-priority", label: "优先级有误" },
  { id: "other", label: "其他", requiresInput: true },
];

export function MessageActionsClassic() {
  const [version, setVersion] = useState(1);
  const [shared, setShared] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const handleShare = () => {
    setShared(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setShared(false), 1600);
  };

  return (
    <div data-ui-message="" className="mx-auto flex w-full max-w-xl flex-col gap-3 py-2">
      <MessageVersionText
        text={AUDIT_VERSIONS[version] ?? AUDIT_VERSIONS[0]}
        versionKey={version}
      />
      <MessageActions
        surface="classic"
        quiet={false}
        versions={AUDIT_VERSIONS}
        version={version}
        onVersionChange={setVersion}
        onRegenerate={() => setVersion((prev) => (prev + 1) % AUDIT_VERSIONS.length)}
        reasons={AUDIT_REASONS}
        feedbackTitle="这条诊断建议哪里需要改进？"
        extraActions={
          <button
            type="button"
            aria-label={shared ? "已复制分享链接" : "分享这条回复"}
            onClick={handleShare}
            className="m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            {shared ? (
              <Check aria-hidden="true" className="size-3.5 text-success" />
            ) : (
              <Share2 aria-hidden="true" className="size-3.5" />
            )}
          </button>
        }
      />
    </div>
  );
}

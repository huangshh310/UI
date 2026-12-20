"use client";

import { MessageActions, MessageVersionText } from "@matt-ui/ui";
import { Check, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AUDIT_REASONS, AUDIT_VERSIONS } from "./data";

function ShareButton({ shared, onClick }: { shared: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={shared ? "已复制分享链接" : "分享这条回复"}
      onClick={onClick}
      className="m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      {shared ? (
        <Check aria-hidden="true" className="size-3.5 text-success" />
      ) : (
        <Share2 aria-hidden="true" className="size-3.5" />
      )}
    </button>
  );
}

export default function MessageActionsClassic() {
  const [version, setVersion] = useState(1);
  const [shared, setShared] = useState(false);
  const [feedback, setFeedback] = useState("");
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
        onFeedback={(vote, detail) =>
          setFeedback(
            detail?.reasonLabel ? `已提交：${detail.reasonLabel}` : vote ? "已记录评价" : "",
          )
        }
        labels={{ feedbackTitle: "这条诊断建议哪里需要改进？" }}
        extraActions={<ShareButton shared={shared} onClick={handleShare} />}
      />
      {feedback && <p className="m-0 text-xs text-muted-foreground">{feedback}</p>}
    </div>
  );
}

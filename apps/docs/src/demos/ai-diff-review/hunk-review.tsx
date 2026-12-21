"use client";

import { HunkDiffReview, type HunkDiffVerdict } from "@matt-ui/ui";
import { Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Q3_REFUND_DIFF } from "./hunk-diff.data";

const TOTAL_LINES = Q3_REFUND_DIFF.hunks.reduce((acc, h) => acc + h.lines.length, 0);

const BTN_CLASS =
  "inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground";

function DemoControls({
  notice,
  onStream,
  onReset,
}: {
  notice: string | null;
  onStream: () => void;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button type="button" className={BTN_CLASS} onClick={onStream}>
        <Play className="size-3" aria-hidden="true" />
        <span>重播流式写入</span>
      </button>
      <button type="button" className={BTN_CLASS} onClick={onReset}>
        <RotateCcw className="size-3" aria-hidden="true" />
        <span>重置审阅</span>
      </button>
      {notice && <span className="text-xs text-muted-foreground">{notice}</span>}
    </div>
  );
}

export default function HunkDiffReviewDemo() {
  const [seed, setSeed] = useState(0);
  const [shown, setShown] = useState<number | undefined>(undefined);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (shown === undefined || shown >= TOTAL_LINES) return;
    const timer = window.setTimeout(
      () => setShown((n) => (n === undefined ? undefined : n + 1)),
      90,
    );
    return () => window.clearTimeout(timer);
  }, [shown]);

  const handleApply = (verdicts: Record<string, HunkDiffVerdict>) => {
    const accepted = Object.values(verdicts).filter((v) => v === "accepted").length;
    const rejected = Object.values(verdicts).filter((v) => v === "rejected").length;
    setNotice(`已提交裁决：${accepted} 处接受、${rejected} 处拒绝`);
  };

  return (
    <div className="flex w-full flex-col items-center gap-3 py-2">
      <HunkDiffReview
        key={seed}
        data={Q3_REFUND_DIFF}
        shown={shown !== undefined && shown < TOTAL_LINES ? shown : undefined}
        onApply={handleApply}
        onOpenFile={(file) => setNotice(`打开文件：${file}`)}
      />
      <DemoControls
        notice={notice}
        onStream={() => {
          setNotice(null);
          setSeed((n) => n + 1);
          setShown(1);
        }}
        onReset={() => {
          setNotice(null);
          setShown(undefined);
          setSeed((n) => n + 1);
        }}
      />
    </div>
  );
}

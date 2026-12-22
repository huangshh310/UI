"use client";

import { RootCauseTree } from "@matt-ui/motion";
import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { buildDemoFailure, RCT_STEPS } from "./data";

export default function RootCauseTreeBasic() {
  const [stepIdx, setStepIdx] = useState(RCT_STEPS.length - 1);
  const [detail, setDetail] = useState("4 / 12");

  useEffect(() => {
    if (stepIdx >= RCT_STEPS.length - 1) return;
    const timer = window.setTimeout(
      () => setStepIdx((i) => Math.min(RCT_STEPS.length - 1, i + 1)),
      1350,
    );
    return () => window.clearTimeout(timer);
  }, [stepIdx]);

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-2.5">
      <RootCauseTree
        title="根因定位"
        data={buildDemoFailure(RCT_STEPS[stepIdx]!, detail)}
        onAction={(cause, action) =>
          setDetail(
            action === "fix"
              ? `已推送「${cause.title}」修复 · 重跑中`
              : `已从「${cause.title}」重新验证`,
          )
        }
      />
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => {
            setDetail("4 / 12");
            setStepIdx(0);
          }}
          className="m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-muted/70 px-2.5 font-sans text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <RotateCcw size={12} aria-hidden="true" />
          重放排查过程
        </button>
      </div>
    </div>
  );
}

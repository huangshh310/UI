"use client";

import { AiReasoning, SegmentedControl } from "@matt-ui/motion";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import {
  AUTH_AUDIT_DELAYS,
  AUTH_AUDIT_STREAM_STEPS,
  AUTH_SOURCE_DELAYS,
  AUTH_SOURCE_STEPS,
  AUTH_TICKER_DELAYS,
  AUTH_TICKER_STEPS,
  AUTH_TIMER_DELAYS,
  AUTH_TOOL_STEPS,
} from "./data";

type DemoVariant = "collapsible" | "tools" | "ticker" | "timer" | "sources";

const VARIANT_ITEMS: { value: DemoVariant; label: string }[] = [
  { value: "collapsible", label: "可折叠" },
  { value: "tools", label: "工具时间线" },
  { value: "ticker", label: "步骤轮播" },
  { value: "timer", label: "实时计时" },
  { value: "sources", label: "检索来源" },
];

const isVariant = (value: string): value is DemoVariant =>
  VARIANT_ITEMS.some((item) => item.value === value);

function ActiveVariantStage({ variant, runId }: { variant: DemoVariant; runId: number }) {
  const key = `${variant}-${runId}`;
  if (variant === "collapsible") {
    return (
      <AiReasoning
        key={key}
        variant="collapsible"
        data={AUTH_AUDIT_STREAM_STEPS}
        delays={AUTH_AUDIT_DELAYS}
        collapseOnDone
        maxHeight={180}
      />
    );
  }
  if (variant === "tools") {
    return <AiReasoning key={key} variant="tools" data={AUTH_TOOL_STEPS} collapseOnDone />;
  }
  if (variant === "ticker") {
    return (
      <AiReasoning
        key={key}
        variant="ticker"
        data={AUTH_TICKER_STEPS}
        delays={AUTH_TICKER_DELAYS}
      />
    );
  }
  if (variant === "timer") {
    return (
      <AiReasoning key={key} variant="timer" data={AUTH_TICKER_STEPS} delays={AUTH_TIMER_DELAYS} />
    );
  }
  return (
    <AiReasoning key={key} variant="sources" data={AUTH_SOURCE_STEPS} delays={AUTH_SOURCE_DELAYS} />
  );
}

export default function AiReasoningBasicDemo() {
  const [variant, setVariant] = useState<DemoVariant>("collapsible");
  const [runId, setRunId] = useState(0);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          ariaLabel="推理变体切换"
          value={variant}
          onValueChange={(value) => {
            if (isVariant(value)) setVariant(value);
          }}
          items={VARIANT_ITEMS}
        />
        <button
          type="button"
          aria-label="重播当前变体"
          title="重播当前变体"
          onClick={() => setRunId((n) => n + 1)}
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-solid border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
        </button>
      </div>

      <div className="flex min-h-[228px] w-full items-center justify-center py-4">
        <ActiveVariantStage variant={variant} runId={runId} />
      </div>
    </div>
  );
}

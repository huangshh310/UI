"use client";

import { StaggeredList, type StaggeredListVariant } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { STAGGERED_VARIANT_OPTIONS, STAGGERED_VARIANT_ROWS } from "./data";

export default function StaggeredListVariantsDemo() {
  const [variant, setVariant] = useState<StaggeredListVariant>("scale");
  const [runId, setRunId] = useState(0);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {STAGGERED_VARIANT_OPTIONS.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={variant === item.id ? "primary" : "outline"}
            onClick={() => {
              setVariant(item.id);
              setRunId((n) => n + 1);
            }}
          >
            {item.label}
          </Button>
        ))}
        <Button
          size="sm"
          variant="ghost"
          aria-label="重播列表错峰入场"
          onClick={() => setRunId((n) => n + 1)}
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
        </Button>
      </div>
      <StaggeredList
        key={`${variant}-${runId}`}
        variant={variant}
        staggerMs={55}
        distance={16}
        animateOnMount={runId > 0}
      >
        {STAGGERED_VARIANT_ROWS.map((row) => (
          <div
            key={row.id}
            className="flex items-center justify-between rounded-2xl border border-solid border-border/90 bg-card px-4 py-3 text-xs shadow-xs"
          >
            <span className="font-medium text-foreground">{row.name}</span>
            <span className="font-mono text-muted-foreground tabular-nums">{row.detail}</span>
          </div>
        ))}
      </StaggeredList>
    </div>
  );
}

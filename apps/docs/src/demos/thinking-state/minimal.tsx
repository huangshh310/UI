"use client";

import { SegmentedControl, ThinkingState } from "@matt-ui/motion";
import { useState } from "react";

type MinimalPreset = "pure" | "elapsed" | "done";

const PRESETS: { value: MinimalPreset; label: string }[] = [
  { value: "pure", label: "极简微光" },
  { value: "elapsed", label: "点阵与计时" },
  { value: "done", label: "完成态" },
];

const isPreset = (v: string): v is MinimalPreset => PRESETS.some((item) => item.value === v);

export default function ThinkingStateMinimalDemo() {
  const [preset, setPreset] = useState<MinimalPreset>("pure");

  return (
    <div className="mx-auto grid w-full max-w-[30rem] justify-items-center gap-4">
      <SegmentedControl
        ariaLabel="极简形态预设"
        value={preset}
        onValueChange={(v) => {
          if (isPreset(v)) setPreset(v);
        }}
        items={PRESETS}
      />
      <div className="flex min-h-[120px] w-full items-center justify-center rounded-xl bg-card px-6 py-8 ring-1 ring-border shadow-xs">
        <ThinkingState
          key={preset}
          variant="minimal"
          label={preset === "pure" ? "思考中" : undefined}
          showIndicator={preset === "elapsed"}
          showElapsed={preset !== "pure"}
          done={preset === "done"}
        />
      </div>
    </div>
  );
}

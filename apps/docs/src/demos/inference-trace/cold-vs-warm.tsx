"use client";

import { InferenceTrace } from "@matt-ui/motion";
import { useState } from "react";
import { COLD_START_TRACE, WARM_CACHE_TRACE } from "./data";

export default function InferenceTraceColdVsWarmDemo() {
  const [profile, setProfile] = useState<"cold" | "warm">("cold");
  const current = profile === "cold" ? COLD_START_TRACE : WARM_CACHE_TRACE;

  return (
    <div className="flex w-full flex-col items-center gap-3 py-2">
      <div className="inline-flex rounded-lg border border-border bg-muted/50 p-0.5">
        <button
          type="button"
          onClick={() => setProfile("cold")}
          data-active={profile === "cold"}
          className="cursor-pointer rounded-md px-3 py-1 text-xs font-medium text-muted-foreground transition-colors data-[active=true]:bg-card data-[active=true]:text-foreground data-[active=true]:shadow-2xs"
        >
          冷启动（首次加载权重）
        </button>
        <button
          type="button"
          onClick={() => setProfile("warm")}
          data-active={profile === "warm"}
          className="cursor-pointer rounded-md px-3 py-1 text-xs font-medium text-muted-foreground transition-colors data-[active=true]:bg-card data-[active=true]:text-foreground data-[active=true]:shadow-2xs"
        >
          热缓存（权重常驻显存）
        </button>
      </div>
      <InferenceTrace
        surface="clean"
        model={current.model}
        steps={current.steps}
        span={7000}
        firstToken={current.firstToken}
        tokens={current.tokens}
        speed={current.speed}
      />
    </div>
  );
}

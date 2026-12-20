"use client";

/**
 * 示例：通过 applySurfacePatch 驱动流式增量更新的多区域语义看板。
 */
import { AiSurface, applySurfacePatch, type SurfaceView } from "@matt-ui/ui";
import { useState } from "react";
import { INITIAL_ROLLOUT_VIEW, ROLLOUT_PATCH_STEPS } from "./data";

const BTN_OUTLINE =
  "cursor-pointer rounded-lg bg-card px-3 py-1.5 font-sans text-xs font-medium text-foreground shadow-2xs transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45";

const BTN_PRIMARY =
  "cursor-pointer rounded-lg bg-foreground px-3 py-1.5 font-sans text-xs font-medium text-background shadow-xs transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45";

const AiSurfaceBasic = () => {
  const [step, setStep] = useState(0);
  const [view, setView] = useState<SurfaceView>(INITIAL_ROLLOUT_VIEW);
  const streaming = step < ROLLOUT_PATCH_STEPS.length;

  const advance = () => {
    const patches = ROLLOUT_PATCH_STEPS[step];
    if (!patches) return;
    setView((prev) => applySurfacePatch(prev, patches));
    setStep((prev) => prev + 1);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => {
            setView(INITIAL_ROLLOUT_VIEW);
            setStep(0);
          }}
          className={BTN_OUTLINE}
        >
          重置初始态
        </button>
        <button type="button" disabled={!streaming} onClick={advance} className={BTN_PRIMARY}>
          {streaming ? "推送下一帧 Patch" : "流式更新已完成"}
        </button>
      </div>
      <AiSurface uischema={view} streaming={streaming} />
    </div>
  );
};

export default AiSurfaceBasic;

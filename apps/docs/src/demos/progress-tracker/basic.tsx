"use client";

/**
 * 示例：ProgressTracker 展示五步上手清单并自动播放。
 * 对勾逐个描边画出、进度条步进；全部完成后进度条变绿并出现庆祝徽章，点击任意行可手动切换。
 * 完成态受控：父组件持有已完成 id 列表，可随时重置。
 */
import { Button, ProgressTracker } from "@matt-ui/ui";
import { useState } from "react";
import { ONBOARDING_STEPS } from "./data";

const INITIAL = ONBOARDING_STEPS.filter((step) => step.done).map((step) => step.id);

export default function ProgressTrackerBasicDemo() {
  const [completed, setCompleted] = useState<string[]>(INITIAL);
  const [finished, setFinished] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col items-end gap-2">
      <ProgressTracker
        title="快速上手"
        data={ONBOARDING_STEPS}
        completed={completed}
        onCompletedChange={setCompleted}
        onComplete={() => setFinished(true)}
        autoPlay
        intervalMs={1400}
      />
      <Button
        size="sm"
        variant="outline"
        disabled={!finished}
        onClick={() => {
          setFinished(false);
          setCompleted(INITIAL);
        }}
      >
        重新播放
      </Button>
    </div>
  );
}

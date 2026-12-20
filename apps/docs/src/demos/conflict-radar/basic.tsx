"use client";

/**
 * 示例：三个智能体各自在分支上写代码，编辑随时间出现；重叠行标为冲突并连线，
 * 点击冲突行在下方比较一句话方案，全部选定且智能体完成后触发外部合并。
 */
import { ConflictRadar } from "@matt-ui/ui";
import { useEffect, useMemo, useState } from "react";
import { buildRadarAgents, buildRadarFiles } from "./data";

export default function ConflictRadarBasicDemo() {
  const [step, setStep] = useState(0);
  const [merged, setMerged] = useState(false);

  useEffect(() => {
    if (step >= 5) return;
    const timer = window.setTimeout(() => setStep((s) => s + 1), 2500);
    return () => window.clearTimeout(timer);
  }, [step]);

  const data = useMemo(
    () => ({ agents: buildRadarAgents(step), files: buildRadarFiles(step) }),
    [step],
  );

  return (
    <div className="grid w-full min-w-0 max-w-[560px] place-items-center max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:shrink-0">
      <ConflictRadar data={data} merged={merged} onMerge={() => setMerged(true)} />
    </div>
  );
}

"use client";

/**
 * 示例：AiVoiceOrb 浅色与深色并排自适应对比（fit）。
 */
import { AiVoiceOrb } from "@matt-ui/ui/catalog";

export default function AiVoiceOrbCompactFitDemo() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="flex flex-col items-center rounded-2xl border border-solid border-border/80 bg-card p-3 shadow-xs dark:border-white/10">
        <span className="self-start px-2 font-mono text-[11px] text-muted-foreground">
          浅色声场
        </span>
        <div className="w-full max-w-[240px]">
          <AiVoiceOrb fit theme="light" />
        </div>
      </div>
      <div className="flex flex-col items-center rounded-2xl border border-solid border-white/10 bg-neutral-950 p-3 shadow-sm">
        <span className="self-start px-2 font-mono text-[11px] text-neutral-400">深色声场</span>
        <div className="w-full max-w-[240px]">
          <AiVoiceOrb fit theme="dark" />
        </div>
      </div>
    </div>
  );
}

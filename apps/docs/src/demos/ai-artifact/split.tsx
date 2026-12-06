"use client";

/**
 * 示例：AiArtifact 分栏对照模式（split），左侧实时预览与右侧代码同步对照。
 */
import { AiArtifact } from "@matt-ui/ui";

const SPLIT_CODE = `export function WeatherPill() {
  return (
    <div className="rounded-2xl border bg-card px-4 py-3 shadow-xs">
      <div className="text-xs text-muted-foreground">京都 · 东山区</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">21°C 晴转多云</div>
    </div>
  );
}`;

export default function AiArtifactSplitDemo() {
  return (
    <div className="w-full max-w-3xl">
      <AiArtifact
        variant="split"
        title="WeatherPill.tsx"
        language="tsx"
        code={SPLIT_CODE}
        preview={
          <div className="rounded-2xl border border-solid border-border/85 bg-card px-5 py-4 text-left shadow-sm dark:border-white/12">
            <div className="text-[11px] font-medium text-muted-foreground">京都 · 东山区</div>
            <div className="mt-1 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
              21°C 晴转多云
            </div>
            <div className="mt-1.5 text-xs text-muted-foreground">
              日落 17:42 · 适宜傍晚漫步哲学之道
            </div>
          </div>
        }
      />
    </div>
  );
}

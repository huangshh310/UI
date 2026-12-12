"use client";

/**
 * 示例：TurnDots 六种相位的点阵编排与语义色总览，以及三种行内尺寸。
 */
import { TurnDots, type TurnDotsPhase } from "@matt-ui/ui";

const PHASES: { id: TurnDotsPhase; zh: string; blurb: string }[] = [
  { id: "thinking", zh: "思考", blurb: "九点无序闪烁" },
  { id: "execute", zh: "执行", blurb: "外圈顺时针追逐" },
  { id: "read", zh: "阅读", blurb: "对角线波次扫掠" },
  { id: "search", zh: "检索", blurb: "左右来回扫描" },
  { id: "write", zh: "写入", blurb: "逐格顺序填充" },
  { id: "compacting", zh: "压缩", blurb: "向心收缩呼吸" },
];

const PhaseCell = ({ phase, zh, blurb }: { phase: TurnDotsPhase; zh: string; blurb: string }) => (
  <div className="flex flex-col items-center gap-2 rounded-xl border border-solid border-border bg-card/70 px-4 py-4 dark:border-white/10 dark:bg-white/[0.03]">
    <TurnDots phase={phase} size={16} />
    <div className="flex flex-col items-center gap-0.5">
      <span className="font-mono text-[11px] font-medium text-foreground">{phase}</span>
      <span className="text-[10px] text-muted-foreground">
        {zh} · {blurb}
      </span>
    </div>
  </div>
);

export default function TurnDotsBasicDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5 py-2">
      <div className="grid w-full grid-cols-3 gap-2.5">
        {PHASES.map((item) => (
          <PhaseCell key={item.id} phase={item.id} zh={item.zh} blurb={item.blurb} />
        ))}
      </div>
      <div className="flex items-center gap-5 rounded-full border border-solid border-border bg-muted/60 px-4 py-2 dark:border-white/10 dark:bg-white/[0.04]">
        {[12, 15, 20].map((size) => (
          <span key={size} className="flex items-center gap-1.5">
            <TurnDots phase="execute" size={size} />
            <span className="font-mono text-[10px] text-muted-foreground">{size}px</span>
          </span>
        ))}
      </div>
    </div>
  );
}

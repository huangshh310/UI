import { useEffect, useRef, useState } from "react";
import { cn } from "@matt-ui/utils";
import { TriangleAlert } from "lucide-react";
import type { CostStep } from "./cost-waterfall.types.js";
import { waterfallFocus, waterfallLabel } from "./cost-waterfall.variants.js";

const detailNames = {
  llm: ["Prompt", "Response"],
  tool: ["Input", "Output"],
  agent: ["Task", "Result"],
} as const;
function CostText({ label, text }: { label: string; text?: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const element = container.current!;
    const measure = () => setOverflow(element.scrollHeight > element.clientHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(element.firstElementChild!);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="min-w-0 rounded-lg bg-card px-2.5 py-2 shadow-xs ring-1 ring-border">
      <div className={waterfallLabel}>{label}</div>
      <div
        ref={container}
        {...(overflow ? { tabIndex: 0, role: "region", "aria-label": label } : {})}
        className={cn(
          waterfallFocus,
          "mt-0.5 max-h-40 overflow-auto text-[12px] leading-[18px] whitespace-pre-wrap [overflow-wrap:anywhere]",
        )}
      >
        <div>{text || "–"}</div>
      </div>
    </div>
  );
}
export function CostDetails({ step }: { step: CostStep }) {
  const [input, output] = detailNames[step.kind];
  return (
    <div className="grid min-w-0 gap-2 px-4 pt-1 pb-2.5 motion-safe:animate-[matt-cost-row_var(--ui-duration-normal)_ease-out] @min-[520px]:grid-cols-2 @min-[520px]:pl-[58px]">
      {step.error && (
        <div className="col-span-full flex items-start gap-1.5 text-[12px] text-destructive [overflow-wrap:anywhere]">
          <TriangleAlert size={13} aria-hidden className="mt-1 shrink-0" />
          {step.error}
        </div>
      )}
      <CostText text={step.input} label={input} />
      <CostText text={step.output} label={output} />
    </div>
  );
}

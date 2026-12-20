import { cn } from "@matt-ui/utils";
import { RotateCw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import { FlameIcon } from "./agent-flame-graph.icon.js";
import { flameSelf, type FlameFormats, type FlameFrame } from "./agent-flame-graph.model.js";
import type { AgentFlameGraphBaseProps, AgentFlameGraphLabels } from "./agent-flame-graph.types.js";
import { flameButton } from "./agent-flame-graph.variants.js";

export interface FlameAnchor {
  id: string;
  element: HTMLElement;
}
interface CardProps {
  frame: FlameFrame;
  formats: FlameFormats;
  anchor: FlameAnchor;
  retry: AgentFlameGraphBaseProps["onRetryNode"];
  back: () => void;
  labels: AgentFlameGraphLabels;
}
function CallStats({ frame, formats, labels }: Pick<CardProps, "frame" | "formats" | "labels">) {
  const self = flameSelf(frame);
  const share = frame.time ? Math.round((100 * self) / frame.time) : 0;
  const fields = [
    [labels.totalTime, formats.time(frame.time)],
    [labels.selfTime, `${formats.time(self)} · ${share}%`],
    [labels.metrics.tokens, frame.tokens ? formats.tokens(frame.tokens) : "–"],
    [labels.cost, frame.cost ? formats.cost(frame.cost) : "–"],
  ];
  return (
    <dl className="m-0 grid grid-cols-2 gap-x-2 gap-y-1.5">
      {fields.map(([label, value]) => (
        <div key={label}>
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="m-0 mt-0.5 font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
function RetryAction({
  frame,
  back,
  retry,
  labels,
}: Pick<CardProps, "frame" | "back" | "retry" | "labels">) {
  const { node, status } = frame;
  return (
    <>
      {" "}
      {status === "failed" && retry && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={cn(
              flameButton,
              "h-7 bg-card px-2.5 font-medium shadow-sm ring-1 ring-border",
            )}
            onClick={() => retry(node)}
            onKeyDown={(event) => {
              if (event.key === "Escape" || (event.key === "Tab" && event.shiftKey)) {
                event.preventDefault();
                event.stopPropagation();
                back();
              }
            }}
          >
            <RotateCw size={12} aria-hidden="true" />
            {labels.retry}
          </button>
          <span className="text-muted-foreground">
            {labels.retryShortcut} <kbd className="rounded-sm bg-muted px-1 font-mono">R</kbd>
          </span>
        </div>
      )}
    </>
  );
}
function useCardPosition(anchor: FlameAnchor) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const card = ref.current!;
    card.showPopover?.();
    function position() {
      const rect = anchor.element.getBoundingClientRect();
      const width = card.offsetWidth;
      const height = card.offsetHeight;
      const below = rect.bottom + height <= window.innerHeight - 8;
      const top = below ? rect.bottom : Math.max(8, rect.top - height);
      const left = Math.max(
        8,
        Math.min(window.innerWidth - width - 8, rect.left + (rect.width - width) / 2),
      );
      card.style.top = top + "px";
      card.style.left = left + "px";
    }
    position();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(position);
    observer?.observe(card);
    window.addEventListener("scroll", position, true);
    window.addEventListener("resize", position);
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("resize", position);
    };
  }, [anchor]);
  return ref;
}
export function FlameCard({ frame, formats, anchor, retry, back, labels }: CardProps) {
  const { node, status } = frame;
  const reduced = useReducedMotion();
  const ref = useCardPosition(anchor);
  const subtitle = [labels.kinds[node.kind], node.model ?? node.tool].filter(Boolean).join(" · ");
  return (
    <div
      data-flame-card=""
      ref={ref}
      popover={typeof anchor.element.showPopover === "function" ? "manual" : undefined}
      className={cn(
        "fixed inset-auto m-0 w-[280px] max-w-[calc(100vw-16px)] overflow-visible border-0 bg-transparent px-0 py-1.5 text-popover-foreground",
        status !== "failed" && "pointer-events-none",
      )}
    >
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 480, damping: 32 }}
        className="flex flex-col gap-2 rounded-xl bg-popover p-3 text-xs leading-4 wrap-anywhere text-popover-foreground shadow-lg ring-1 ring-border"
      >
        <div className="flex items-start gap-2">
          <span className="mt-0.5">
            <FlameIcon node={node} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-medium">{node.name}</div>
            <div className="text-muted-foreground">{subtitle}</div>
          </div>
          {status !== "done" && (
            <span className={status === "failed" ? "text-destructive" : "text-(--fg-blue)"}>
              {labels.states[status]}
            </span>
          )}
        </div>
        <CallStats frame={frame} formats={formats} labels={labels} />
        {node.error && (
          <div className="rounded-md bg-destructive/10 px-2 py-1.5 text-destructive">
            {node.error}
          </div>
        )}
        {node.detail && <div className="text-muted-foreground">{node.detail}</div>}
        <RetryAction frame={frame} back={back} retry={retry} labels={labels} />
      </motion.div>
    </div>
  );
}

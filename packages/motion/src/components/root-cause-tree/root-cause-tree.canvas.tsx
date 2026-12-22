import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import type { KeyboardEvent } from "react";
import type {
  GateMarker,
  ResolvedCause,
  TreeSummary,
  WideLayout,
} from "./root-cause-tree.model.js";
import { CauseCard } from "./root-cause-tree.node.js";
import type { FailureRoot, RootCauseTreeLabels } from "./root-cause-tree.types.js";
import { rctGateBase, rctGateIdle, rctGateLit } from "./root-cause-tree.variants.js";

function WideTreeSvg({ layout, reduced }: { layout: WideLayout; reduced: boolean }) {
  const maxDepth = Math.max(1, ...layout.edges.map((e) => e.depth));
  return (
    <svg
      aria-hidden="true"
      width={layout.width}
      height={layout.height}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {layout.edges.map((edge) => {
        const stroke = edge.lit
          ? "var(--ui-trail)"
          : edge.ruledOut
            ? "var(--ui-input)"
            : "var(--ui-border)";
        if (edge.lit) {
          const delay = (maxDepth - edge.depth) * 0.14;
          return (
            <motion.path
              key={edge.id}
              d={edge.path}
              fill="none"
              stroke={stroke}
              strokeWidth={1.6}
              strokeLinecap="round"
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={reduced ? { duration: 0 } : { duration: 0.32, delay, ease: "easeOut" }}
            />
          );
        }
        return (
          <path
            key={edge.id}
            d={edge.path}
            fill="none"
            stroke={stroke}
            strokeWidth={1.35}
            strokeDasharray={edge.ruledOut ? "3 3" : undefined}
            strokeOpacity={edge.ruledOut ? 0.65 : 1}
          />
        );
      })}
    </svg>
  );
}

function GateBadges({ gates }: { gates: readonly GateMarker[] }) {
  return gates.map((gate) => (
    <span
      key={gate.id}
      aria-hidden="true"
      style={{ left: gate.x, top: gate.y }}
      className={cn(
        rctGateBase,
        "pointer-events-none absolute z-[2] -translate-x-1/2 -translate-y-1/2",
        gate.lit ? rctGateLit : rctGateIdle,
      )}
    >
      {gate.gate}
    </span>
  ));
}

export interface CanvasProps {
  layout: WideLayout;
  failure: FailureRoot;
  summary: TreeSummary;
  selectedId: string | null;
  focusedId: string;
  reduced: boolean;
  formatTime: (ms: number) => string;
  labels: RootCauseTreeLabels;
  onSelect: (id: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>, id: string) => void;
}

export function WideTreeCanvas(props: CanvasProps) {
  const { layout, summary, selectedId } = props;
  const resolved = summary.rootCauses.length > 0;
  const investigating = summary.checkingCount > 0;
  return (
    <div data-slot="root-cause-tree-canvas" className="relative" style={{ height: layout.height }}>
      <WideTreeSvg layout={layout} reduced={props.reduced} />
      <GateBadges gates={layout.gates} />
      {layout.nodes.map((box) => (
        <div
          key={box.item.id}
          style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
          className="absolute z-[3]"
        >
          <CauseCard
            item={box.item}
            failure={props.failure}
            narrow={false}
            selected={selectedId === box.item.id}
            dimmed={selectedId !== null && selectedId !== box.item.id}
            resolved={resolved}
            investigating={investigating}
            tabIndex={props.focusedId === box.item.id ? 0 : -1}
            formatTime={props.formatTime}
            labels={props.labels}
            onSelect={props.onSelect}
            onKeyDown={props.onKeyDown}
          />
        </div>
      ))}
    </div>
  );
}

function NarrowConnector({
  depth,
  lit,
  ruledOut,
}: {
  depth: number;
  lit: boolean;
  ruledOut: boolean;
}) {
  if (depth <= 0) return null;
  return (
    <span
      aria-hidden="true"
      style={{ left: depth * 18 - 12 }}
      className={cn(
        "pointer-events-none absolute -top-2.5 h-[calc(50%+10px)] w-3 rounded-bl-[6px] border-0 border-b-[1.5px] border-l-[1.5px]",
        lit
          ? "border-solid border-trail"
          : ruledOut
            ? "border-dashed border-border/70"
            : "border-solid border-border",
      )}
    />
  );
}

export function NarrowTreeList(props: Omit<CanvasProps, "layout" | "reduced">) {
  const { summary, selectedId } = props;
  const resolved = summary.rootCauses.length > 0;
  const investigating = summary.checkingCount > 0;
  return (
    <div data-slot="root-cause-tree-list" className="flex min-w-0 flex-col gap-2">
      {summary.flat.map((item) => (
        <div
          key={item.id}
          className="relative flex min-w-0 items-center"
          style={{ paddingLeft: item.depth * 18 }}
        >
          <NarrowConnector
            depth={item.depth}
            lit={item.lit}
            ruledOut={item.status === "ruled-out"}
          />
          <CauseCard
            item={item}
            failure={props.failure}
            narrow
            selected={selectedId === item.id}
            dimmed={selectedId !== null && selectedId !== item.id}
            resolved={resolved}
            investigating={investigating}
            tabIndex={props.focusedId === item.id ? 0 : -1}
            formatTime={props.formatTime}
            labels={props.labels}
            onSelect={props.onSelect}
            onKeyDown={props.onKeyDown}
          />
        </div>
      ))}
    </div>
  );
}

function siblingTarget(key: string, current: ResolvedCause, summary: TreeSummary) {
  const siblings = current.parentId ? (summary.byId.get(current.parentId)?.children ?? []) : [];
  const idx = siblings.findIndex((s) => s.id === current.id);
  if (idx < 0) return null;
  const next = key === "ArrowLeft" ? siblings[idx - 1] : siblings[idx + 1];
  return next?.id ?? null;
}

export function nextTreeFocusId(
  key: string,
  current: ResolvedCause,
  summary: TreeSummary,
  narrow: boolean,
): string | null {
  const flat = summary.flat;
  const idx = flat.findIndex((item) => item.id === current.id);
  const actions: Record<string, () => string | null> = {
    Home: () => flat[0]?.id ?? null,
    End: () => flat[flat.length - 1]?.id ?? null,
    ArrowUp: () => (narrow ? (flat[Math.max(0, idx - 1)]?.id ?? null) : current.parentId),
    ArrowDown: () =>
      narrow
        ? (flat[Math.min(flat.length - 1, idx + 1)]?.id ?? null)
        : (current.children[0]?.id ?? null),
    ArrowLeft: () => (narrow ? current.parentId : siblingTarget(key, current, summary)),
    ArrowRight: () =>
      narrow ? (current.children[0]?.id ?? null) : siblingTarget(key, current, summary),
  };
  return Object.hasOwn(actions, key) ? actions[key]!() : null;
}

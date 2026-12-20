import { cn } from "@matt-ui/utils";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { FlameCard, type FlameAnchor } from "./agent-flame-graph.card.js";
import { FlameIcon } from "./agent-flame-graph.icon.js";
import {
  type FlameBlock,
  type FlameFormats,
  type FlameLayout,
  type FlameFrame,
} from "./agent-flame-graph.model.js";
import type {
  AgentFlameGraphBaseProps,
  AgentFlameGraphLabels,
  FlameMetric,
} from "./agent-flame-graph.types.js";

interface GraphProps {
  onBack: React.KeyboardEventHandler<HTMLElement>;
  layout: FlameLayout;
  metric: FlameMetric;
  formats: FlameFormats;
  matches: Set<string> | undefined;
  zoom: (id: string | null) => void;
  retry: AgentFlameGraphBaseProps["onRetryNode"];
  labels: AgentFlameGraphLabels;
}
function blockName(
  frame: FlameFrame,
  { formats, metric, labels }: Pick<GraphProps, "formats" | "metric" | "labels">,
) {
  const { node, status, time, tokens, cost } = frame;
  const amounts = {
    time: formats.time(time),
    tokens: labels.tokens(formats.tokens(tokens)),
    cost: formats.cost(cost),
  };
  return [
    `${node.name} ${amounts[metric]}`,
    labels.kinds[node.kind],
    labels.states[status],
    metric !== "time" && amounts.time,
    metric !== "tokens" && amounts.tokens,
    metric !== "cost" && amounts.cost,
    node.detail,
  ]
    .filter(Boolean)
    .join("，");
}
function FlameAxis({ layout, metric, formats }: Pick<GraphProps, "layout" | "metric" | "formats">) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden text-muted-foreground"
    >
      {layout.ticks.map((tick) => (
        <div
          key={tick}
          data-flame-tick=""
          className="absolute inset-y-0 whitespace-nowrap border-0 border-l border-solid border-border pl-1 text-xs leading-5"
          style={{ left: `${(tick / layout.scale) * 100}%` }}
        >
          {tick
            ? formats[metric](tick)
                .replace(/\.0s$/, "s")
                .replace(/m 00s$/, "m")
            : "0"}
        </div>
      ))}
      {layout.live && (
        <div
          className="absolute inset-y-0 w-px bg-(--fg-blue)/60"
          style={{ left: `${(layout.scope.time / layout.scale) * 100}%` }}
        >
          <span className="absolute top-5 -left-0.5 size-[5px] rounded-full bg-(--fg-blue) ring-1 ring-card" />
        </div>
      )}
    </div>
  );
}
function adjacent(layout: FlameLayout, block: FlameBlock, key: string) {
  const { blocks, scope } = layout;
  if (key === "Home") return scope;
  if (key === "ArrowUp") return block.frame.parent;
  if (key === "ArrowDown") return blocks.find((item) => item.frame.parent === block.frame)?.frame;
  const row = blocks.filter((item) => item.row === block.row);
  const index = row.indexOf(block);
  if (key === "ArrowLeft") return row[index - 1]?.frame;
  if (key === "ArrowRight") return row[index + 1]?.frame;
  return null;
}
function useBlockFocus(layout: FlameLayout) {
  const tree = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState<string>();
  const [anchor, show] = useState<FlameAnchor | null>(null);
  const active = layout.blocks.find((b) => b.frame.node.id === current)?.frame ?? layout.scope;
  const target = layout.blocks.find((b) => b.frame.node.id === anchor?.id)?.frame;
  function focus(frame: FlameFrame) {
    const index = layout.blocks.findIndex((item) => item.frame === frame);
    const el = tree.current?.children.item(index)?.querySelector("button");
    el?.focus({ preventScroll: true });
    el?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }
  function reveal(id: string, el: HTMLElement) {
    show({ id, element: el });
  }
  useEffect(() => {
    if (!anchor) return;
    const outside = (event: PointerEvent) => {
      if (!tree.current?.parentElement?.contains(event.target as Node)) show(null);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [anchor]);
  return { tree, active, target, anchor, show, focus, reveal, setCurrent };
}
type BlockFocus = ReturnType<typeof useBlockFocus>;
function handleBlockKey(
  event: KeyboardEvent,
  block: FlameBlock,
  props: GraphProps,
  state: BlockFocus,
) {
  const { node, status } = block.frame;
  if (event.key.toLowerCase() === "r" && status === "failed" && !event.ctrlKey && !event.metaKey) {
    props.retry?.(node);
    return;
  }
  if (event.key === "Tab" || event.key === "Enter" || event.key === " ") return;
  const next = adjacent(props.layout, block, event.key);
  if (!next) return;
  event.preventDefault();
  state.focus(next);
}
function BlockCaption({
  frame,
  metric,
  formats,
}: { frame: FlameFrame } & Pick<GraphProps, "metric" | "formats">) {
  const { node } = frame;
  return (
    <>
      <span
        aria-hidden="true"
        data-caption=""
        className="relative z-1 min-w-0 flex-1 items-center gap-1 px-1.5"
      >
        <FlameIcon node={node} />
        <span className="truncate">{node.name}</span>
      </span>
      <span
        aria-hidden="true"
        data-amount=""
        className="relative z-1 mr-0.5 shrink-0 rounded-sm bg-card/90 px-1 text-muted-foreground"
      >
        {formats[metric](frame[metric])}
      </span>
    </>
  );
}
function CallBlock({
  block,
  props,
  state,
}: {
  block: FlameBlock;
  props: GraphProps;
  state: BlockFocus;
}) {
  const { frame, ancestor, left, width, row } = block;
  const { node, status } = frame;
  const { metric, formats, matches } = props;
  const kind = status === "failed" ? "failed" : node.kind;
  const style = {
    left: `${100 * left}%`,
    width: `max(1px,calc(${100 * width}% - 1.5px))`,
    top: row * 22 + 1,
    "--fg-custom": kind === "failed" ? undefined : node.color,
  } as CSSProperties;
  return (
    <div role="none" data-flame-box="" style={style} className={cn(ancestor && "opacity-60")}>
      <button
        type="button"
        role="treeitem"
        aria-level={row + 1}
        tabIndex={state.active === frame ? 0 : -1}
        data-flame-kind={kind}
        data-match={matches?.has(node.id)}
        data-live={status === "running" || undefined}
        className="relative m-0 flex size-full cursor-pointer appearance-none items-center overflow-hidden rounded-[3px] border-0 p-0 text-left font-[inherit] text-xs leading-4 outline-none"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") state.reveal(node.id, e.currentTarget);
        }}
        onFocus={(e) => {
          state.setCurrent(node.id);
          state.reveal(node.id, e.currentTarget);
        }}
        onKeyDown={(e) => handleBlockKey(e, block, props, state)}
        onClick={(e) => {
          state.setCurrent(node.id);
          state.reveal(node.id, e.currentTarget);
          props.zoom(frame === props.layout.scope ? (frame.parent?.node.id ?? null) : node.id);
        }}
      >
        <span className="sr-only">{blockName(frame, props)}</span>
        <BlockCaption frame={frame} metric={metric} formats={formats} />
      </button>
    </div>
  );
}
export function FlameTree(props: GraphProps) {
  const { layout, retry, formats, labels } = props;
  const state = useBlockFocus(layout);
  const { target, anchor, show, tree } = state;
  const hasValue = layout.scope[props.metric] > 0;
  return (
    <div
      className="relative mx-3 h-[244px]"
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") show(null);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) show(null);
      }}
    >
      <FlameAxis {...props} />
      <div
        ref={tree}
        role="tree"
        tabIndex={-1}
        onKeyDown={props.onBack}
        aria-label={labels.callStack}
        className="absolute inset-x-0 top-6 h-[220px] overflow-x-hidden overflow-y-auto overscroll-contain"
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) show(null);
        }}
      >
        {layout.blocks.map((block) => (
          <CallBlock key={block.frame.node.id} block={block} props={props} state={state} />
        ))}
      </div>
      {!hasValue && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-muted-foreground">
          {labels.noUsage}
        </div>
      )}
      {target && anchor && (
        <FlameCard
          frame={target}
          formats={formats}
          anchor={anchor}
          retry={retry}
          labels={labels}
          back={() => state.focus(target)}
        />
      )}
    </div>
  );
}

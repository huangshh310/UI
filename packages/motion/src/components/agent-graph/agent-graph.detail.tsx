import { cn } from "@matt-ui/utils";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { motion } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import type { GraphCall, GraphNode } from "./agent-graph.types.js";
import type { GraphEntry, GraphModel } from "./agent-graph.model.js";
import type { GraphPoint } from "./agent-graph.layout.js";
import { GraphIcon } from "./agent-graph.nodes.js";
import { graphButton, graphTile, graphStates } from "./agent-graph.variants.js";
function graphResult(call: GraphCall) {
  if (call.status === "pending") return "等待响应";
  if (call.status === "error") return "失败";
  if (call.ms === undefined) return "已响应";
  return call.ms >= 1000 ? (call.ms / 1000).toFixed(1) + "s" : call.ms + "ms";
}
function CallRow({ call, node, model }: { call: GraphCall; node: GraphNode; model: GraphModel }) {
  const sent = call.from === node.id;
  const peer = model.entries.get(sent ? call.to : call.from)!.node;
  const Arrow = sent ? ArrowRight : ArrowLeft;
  return (
    <div className="flex items-center gap-1.5 py-1.5">
      <Arrow aria-hidden size={12} className="shrink-0 text-muted-foreground" />
      <span className="sr-only">{sent ? "发往" : "来自"}</span>
      <span
        aria-hidden
        className="flex size-3.5 shrink-0 items-center justify-center [&_svg]:size-3.5"
      >
        <GraphIcon node={peer} />
      </span>
      <span title={call.label} className="min-w-0 flex-1 truncate">
        {peer.name}
        {call.label && <span className="text-muted-foreground"> · {call.label}</span>}
      </span>
      <span
        className={cn(
          "shrink-0 text-[11px] tabular-nums text-muted-foreground",
          call.status === "error" && "text-destructive",
        )}
      >
        {graphResult(call)}
      </span>
    </div>
  );
}
interface GraphDetailProps {
  entry: GraphEntry;
  model: GraphModel;
  point: GraphPoint;
  width: number;
  height: number;
  small: boolean;
  format: (cost: number) => string;
  id: string;
  close: () => void;
  reduced: boolean;
}
function DetailHead({ node, close }: { node: GraphNode; close: () => void }) {
  const status = node.status && graphStates[node.status];
  return (
    <div className="flex items-center gap-2">
      <span className={cn(graphTile, "size-7 [&_svg]:size-4")} aria-hidden>
        <GraphIcon node={node} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <strong className="truncate font-medium">{node.name}</strong>
        <span className="truncate text-[11px] text-muted-foreground">{node.detail}</span>
      </span>
      {status && (
        <span className={cn("rounded-md bg-muted/50 px-1 text-[11px]", status.tone)}>
          {status.text}
        </span>
      )}
      <button
        type="button"
        aria-label="关闭详情"
        className={cn(graphButton, "size-5 text-muted-foreground hover:bg-muted")}
        onClick={close}
      >
        <X size={14} aria-hidden />
      </button>
    </div>
  );
}
export function GraphDetail(props: GraphDetailProps) {
  const { entry, model, point, width, height, small, format, id, close, reduced } = props;
  const { node, recent, count } = entry;
  const card = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    card.current?.querySelector("button")?.focus({ preventScroll: true });
  }, []);
  const left = point.x + point.size / 2 + 14;
  const side = left + 270 <= width ? left : point.x - point.size / 2 - 274;
  const top = Math.max(8, Math.min(height - 244, point.y - 110));
  const position = small
    ? { left: 8, right: 8, width: "calc(100% - 16px)", bottom: 8 }
    : { left: Math.max(8, side), top, width: 260 };
  return (
    <motion.dialog
      open
      ref={card}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          close();
        }
      }}
      id={id}
      aria-label={node.name + "的详情"}
      initial={reduced ? false : { opacity: 0, scale: 0.97, y: 3 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      style={{ ...position, maxHeight: height - (small ? 8 : top) }}
      className="absolute inset-auto m-0 border-0 overflow-y-auto rounded-xl bg-popover p-2.5 text-popover-foreground shadow-lg ring-1 ring-border"
    >
      <DetailHead node={node} close={close} />
      {node.doing && <div className="mt-2 text-muted-foreground wrap-anywhere">{node.doing}</div>}
      <div className="my-2 border-x-0 border-y border-solid border-border py-0.5">
        {recent.length === 0 && <div className="py-2 text-muted-foreground">暂无调用</div>}
        {recent.map((call) => (
          <CallRow key={call.id} call={call} node={node} model={model} />
        ))}
      </div>
      <div className="flex flex-wrap gap-2 tabular-nums">
        <span>{format(node.cost ?? 0)}</span>
        <span className="text-muted-foreground">近一分钟 {count} 次调用</span>
      </div>
    </motion.dialog>
  );
}

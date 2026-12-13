import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { graphPath, type GraphPoint } from "./agent-graph.layout.js";
import type { GraphModel } from "./agent-graph.model.js";
import type { GraphCall } from "./agent-graph.types.js";
interface GraphPulse {
  call: GraphCall;
  answer: boolean;
}
function graphUpdates(old: Map<string, GraphCall["status"]>, calls: readonly GraphCall[]) {
  const added: GraphPulse[] = [];
  for (const call of calls) {
    if (!old.has(call.id)) added.push({ call, answer: false });
    if (call.status && call.status !== "pending" && call.status !== old.get(call.id))
      added.push({ call, answer: true });
  }
  return added;
}
function useGraphPulses(calls: readonly GraphCall[], reduced: boolean) {
  const previous = useRef<Map<string, GraphCall["status"]> | null>(null);
  const [pulses, setPulses] = useState<GraphPulse[]>([]);
  useEffect(() => {
    const updates = previous.current && !reduced ? graphUpdates(previous.current, calls) : [];
    previous.current = new Map(calls.map((c) => [c.id, c.status]));
    if (updates.length) setPulses((existing) => existing.concat(updates).slice(-48));
    if (reduced) setPulses([]);
  }, [calls, reduced]);
  function remove(item: GraphPulse) {
    setPulses((list) => list.filter((p) => p !== item));
  }
  return { pulses, remove };
}
interface LinkProps {
  model: GraphModel;
  points: Map<string, GraphPoint>;
  calls: readonly GraphCall[];
  highlight: string | null;
  reduced: boolean;
}
interface GraphPulseProps {
  pulse: GraphPulse;
  points: LinkProps["points"];
  finish: () => void;
}
function Pulse({ pulse, points, finish }: GraphPulseProps) {
  const { call, answer } = pulse;
  const start = points.get(answer ? call.to : call.from),
    end = points.get(answer ? call.from : call.to);
  const failed = answer && call.status === "error";
  if (!start || !end) return null;
  const path = graphPath(start, end);
  const color = graphPulseTone(failed, answer);
  return (
    <g data-graph-pulse={answer ? "response" : "request"} className={color}>
      {failed && (
        <motion.path
          d={path}
          stroke="currentColor"
          strokeWidth={3}
          initial={{ opacity: 0.7 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        />
      )}
      <motion.path
        d={path}
        pathLength={100}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray="10 100"
        initial={{ strokeDashoffset: 10 }}
        animate={{ strokeDashoffset: -100 }}
        transition={{ duration: 0.82, ease: "linear" }}
        onAnimationComplete={finish}
      />
      <motion.circle
        r={2.6}
        style={{ offsetPath: 'path("' + path + '")' }}
        stroke="currentColor"
        strokeWidth={1.6}
        className={answer ? "fill-card" : "fill-current"}
        initial={{ offsetDistance: "0%" }}
        animate={{ offsetDistance: "100%" }}
        transition={{ duration: 0.75, ease: "linear" }}
      />
    </g>
  );
}
function graphPulseTone(failed: boolean, answer: boolean) {
  return failed ? "text-destructive" : answer ? "text-success" : "text-(--graph-blue)";
}
export function GraphLinks({ model, points, calls, highlight, reduced }: LinkProps) {
  const { pulses, remove } = useGraphPulses(calls, reduced);
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full" fill="none">
      {Array.from(model.links.values(), ({ a, b, key, heat }) => {
        const active = highlight === a || highlight === b;
        return (
          <path
            key={key}
            data-graph-link=""
            d={graphPath(points.get(a)!, points.get(b)!)}
            className={cn(
              "transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
              active
                ? "stroke-(--graph-blue)/40"
                : highlight
                  ? "stroke-border/40"
                  : "stroke-foreground/8",
            )}
            strokeWidth={1.25 + (2.75 * heat) / model.peak}
          />
        );
      })}
      {!reduced &&
        pulses.map((p) => (
          <Pulse
            key={p.call.id + ":" + p.answer}
            points={points}
            pulse={p}
            finish={() => remove(p)}
          />
        ))}
    </svg>
  );
}

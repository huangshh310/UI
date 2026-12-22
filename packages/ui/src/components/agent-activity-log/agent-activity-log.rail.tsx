"use client";

import { useLayoutEffect, useState, type RefObject } from "react";
import type { AgentActivityEntry } from "./agent-activity-log.types.js";

interface Branch {
  lane: number;
  fork: number;
  last: number;
  merge?: number;
}

export const activityLanes = (entries: readonly AgentActivityEntry[]) => {
  const active = new Map<string, Branch>();
  const branches: Branch[] = [];
  const available: number[] = [];
  let width = 0;
  let main = -1;
  const lanes = entries.map((entry, index) => {
    if (!entry.thread) {
      main = index;
      for (const id of entry.merges ?? []) {
        const branch = active.get(id);
        if (!branch) continue;
        branch.merge = index;
        active.delete(id);
        available.push(branch.lane);
      }
      return 0;
    }
    const existing = active.get(entry.thread);
    if (existing) {
      existing.last = index;
      return existing.lane;
    }
    const branch = { lane: available.pop() ?? ++width, fork: main, last: index };
    active.set(entry.thread, branch);
    branches.push(branch);
    return branch.lane;
  });
  return { branches, lanes, width, main };
};

type Layout = ReturnType<typeof activityLanes>;

const branchPath = (branch: Branch, centers: number[], step: number) => {
  const x = step * branch.lane;
  const end = centers[branch.last] as number;
  const start = centers[branch.fork];
  const merge = branch.merge === undefined ? undefined : centers[branch.merge];
  const path = start === undefined ? `M${x} 0` : `M0 ${start} c0 20 ${x} 10 ${x} 30`;
  if (merge === undefined) return `${path} V${end}`;
  return `${path} V${merge - 30} c0 20 ${-x} 10 ${-x} 30`;
};

const measureRail = (list: HTMLOListElement, layout: Layout) => {
  if (!list.offsetWidth) return [];
  const markers = list.querySelectorAll<HTMLElement>("[data-activity-dot]");
  const centers = Array.from(
    markers,
    (marker) => marker.offsetTop + marker.offsetHeight / 2 + (marker.parentElement?.offsetTop ?? 0),
  );
  const step = parseFloat(getComputedStyle(list).paddingLeft) / (layout.width + 1);
  const paths =
    layout.main < 0 ? [] : [`M0 ${centers[layout.lanes.indexOf(0)]} V${centers[layout.main]}`];
  for (const branch of layout.branches) paths.push(branchPath(branch, centers, step));
  return paths;
};

export const ActivityRail = ({
  listRef,
  layout,
}: {
  listRef: RefObject<HTMLOListElement | null>;
  layout: Layout;
}) => {
  const [paths, setPaths] = useState<string[]>([]);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const draw = () => {
      const next = measureRail(list, layout);
      setPaths((previous) =>
        previous.length === next.length && previous.every((p, i) => p === next[i])
          ? previous
          : next,
      );
    };
    draw();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(draw);
    observer.observe(list);
    for (const item of list.children) observer.observe(item);
    return () => observer.disconnect();
  }, [layout, listRef]);
  return (
    <svg
      aria-hidden="true"
      data-slot="activity-rail"
      className="pointer-events-none absolute inset-0 size-full overflow-visible text-palette-blue/50"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    >
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
};

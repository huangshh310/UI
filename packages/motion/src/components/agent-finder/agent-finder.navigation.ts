import { useState } from "react";
import { finderPath } from "./agent-finder.model.js";
import type { FinderAgent } from "./agent-finder.types.js";

type Trail = { items: string[][]; index: number };
export const useFinderNavigation = (agents: readonly FinderAgent[]) => {
  const [history, setHistory] = useState<Trail>({ items: [[]], index: 0 });
  const { items, index } = history;
  const path = finderPath(agents, items[index]!);
  const ids = path.map((a) => a.id);
  const back = index > 0;
  const forward = index < items.length - 1;
  const visit = (next: string[]) => {
    if (ids.length === next.length && ids.every((id, i) => next[i] === id)) return;
    setHistory({ items: [...items.slice(0, index + 1), next], index: index + 1 });
  };
  const navigate = (target: number | "back" | "forward" | "up") => {
    if (target === "back" || target === "forward") {
      if (target === "back" ? back : forward)
        setHistory({ items, index: index + (target === "back" ? -1 : 1) });
    } else visit(ids.slice(0, target === "up" ? -1 : target));
  };
  return {
    path,
    folder: path.at(-1) ?? null,
    enter: (segments: string[]) => visit([...ids, ...segments]),
    back,
    forward,
    navigate,
  };
};
export type FinderNav = ReturnType<typeof useFinderNavigation>;

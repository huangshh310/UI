import { useRef, useState } from "react";
import { finderPath } from "./agent-finder.model.js";
import { useControllable } from "./agent-finder.state.js";
import type { AgentFinderBaseProps, AgentFinderData, FinderAgent } from "./agent-finder.types.js";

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

export const useFolderNav = (
  agents: AgentFinderData,
  onSelect: AgentFinderBaseProps["onSelect"],
  { query, defaultQuery = "", onQueryChange }: AgentFinderBaseProps,
) => {
  const pendingFocus = useRef(false);
  const restore = () => {
    const pending = pendingFocus.current;
    pendingFocus.current = false;
    return pending;
  };
  const [currentQuery, search] = useControllable(query, defaultQuery, onQueryChange);
  const navigation = useFinderNavigation(agents);
  const folderId = JSON.stringify(navigation.path.map((agent) => agent.id));
  const clear = () => {
    pendingFocus.current = true;
    if (currentQuery) search("");
    onSelect?.(null);
  };
  const nav = {
    ...navigation,
    enter: (ids: string[]) => {
      clear();
      navigation.enter(ids);
    },
    navigate: (target: Parameters<FinderNav["navigate"]>[0]) => {
      clear();
      navigation.navigate(target);
    },
  };
  return { nav, query: currentQuery, search, folderId, restore };
};

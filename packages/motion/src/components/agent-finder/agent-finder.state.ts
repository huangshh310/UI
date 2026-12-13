import { useState, useRef } from "react";
import { finderEntries, pathToEntry, type FinderEntry } from "./agent-finder.model.js";
import type { FinderNav } from "./agent-finder.navigation.js";
import type { AgentFinderProps, FinderAction } from "./agent-finder.types.js";

export interface BrowserInputs {
  props: AgentFinderProps;
  nav: FinderNav;
  icons: boolean;
  query: string;
}
type Inspection = { key: string; quick: boolean };
const clipboardValue = (action: FinderAction, { agent, file }: FinderEntry) => {
  switch (action) {
    case "copy-id":
      return agent.id;
    case "copy-request":
      return file?.request;
    case "copy-response":
      return file?.response;
  }
};

const useInspection = ({ props, nav }: BrowserInputs, rows: FinderEntry[]) => {
  const [inspection, inspect] = useState<Inspection>();
  const [notice, notify] = useState("");
  const returnTo = useRef<HTMLElement>(null);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify("已复制");
    } catch {
      notify("复制失败，请检查剪贴板权限");
    }
  };
  const open = (agent: FinderEntry, action: FinderAction) => {
    const file = agent.file;
    if (action === "open" && file) props.onOpenFile?.(file, agent.agent);
    inspect({ key: agent.key, quick: !!file && action !== "info" });
  };
  const perform = (action: FinderAction, entry: FinderEntry) => {
    const { agent, file } = entry;
    const value = clipboardValue(action, entry);
    if (value !== undefined) void copy(value);
    if (action === "open" && !file) {
      props.onOpen?.(agent);
      nav.enter(pathToEntry(entry, rows));
    } else if (action === "open" || action === "info" || action === "quick-look") {
      open(entry, action);
    }
    props.onAction?.(action, agent, file);
  };
  return { inspection, inspect, perform, notice, returnTo };
};

export const useEntries = (inputs: BrowserInputs) => {
  const { props, icons, nav, query } = inputs;
  const [expanded, setExpanded] = useState(new Set<string>());
  const rows = finderEntries(props.agents, nav.folder, icons ? undefined : expanded, query);
  const [selected, setSelected] = useState<string | undefined>(() => rows[0]?.key);
  const current = rows.find((row) => row.key === selected);
  const panel = useInspection(inputs, rows);
  const toggle = (key: string) => {
    const next = new Set(expanded);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setExpanded(next);
  };
  const select = (entry: FinderEntry | undefined) => {
    if (entry?.key === selected) return;
    setSelected(entry?.key);
    props.onSelect?.(entry?.agent ?? null, entry?.file);
  };
  return { rows, current, select, expanded, toggle, ...panel };
};
export type EntryState = ReturnType<typeof useEntries>;

import { useState, useRef } from "react";
import { useFinderText } from "./agent-finder.context.js";
import { finderEntries, pathToEntry, type FinderEntry } from "./agent-finder.model.js";
import type { FinderNav } from "./agent-finder.navigation.js";
import type { AgentFinderBaseProps, FinderAction, FinderAgent } from "./agent-finder.types.js";

/** 窗口内部各部件用到的数据与回调 */
export interface FinderInputs extends Pick<
  AgentFinderBaseProps,
  "subtitle" | "onSelect" | "onOpen" | "onOpenFile" | "onAction" | "onArrange"
> {
  agents: readonly FinderAgent[];
}

export interface BrowserInputs {
  props: FinderInputs;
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
  const { labels } = useFinderText();
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(labels.copied);
    } catch {
      notify(labels.copyFailed);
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

/** 受控与非受控通用状态：传入 value 时以其为准，变更始终回调 onChange */
export const useControllable = <T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined,
) => {
  const [inner, setInner] = useState(defaultValue);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value ?? inner, set] as const;
};

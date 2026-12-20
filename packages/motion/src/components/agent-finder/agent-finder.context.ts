import { createContext, useContext } from "react";
import { DEFAULT_AGENT_FINDER_LABELS, formatFinderValue } from "./agent-finder.model.js";
import type { AgentFinderLabels, FinderValueKind } from "./agent-finder.types.js";

/** 各部件共享的文案与数值格式 */
export interface FinderText {
  labels: AgentFinderLabels;
  format: (value: number, kind: FinderValueKind) => string;
}

export const FinderTextContext = createContext<FinderText | null>(null);

export const useFinderText = (): FinderText =>
  useContext(FinderTextContext) ?? {
    labels: DEFAULT_AGENT_FINDER_LABELS,
    format: formatFinderValue,
  };

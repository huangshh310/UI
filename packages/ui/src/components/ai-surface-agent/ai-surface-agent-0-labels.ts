"use client";

/**
 * AiSurfaceAgent 领域渲染器文案上下文：将 labels 透传给 rank 5 领域渲染器。
 */
import { createContext, useContext } from "react";
import { DEFAULT_AI_SURFACE_LABELS } from "../ai-surface/index.js";
import type { AiSurfaceAgentLabels } from "./ai-surface-agent.types.js";

export const DEFAULT_AI_SURFACE_AGENT_LABELS: AiSurfaceAgentLabels = {
  ...DEFAULT_AI_SURFACE_LABELS,
  treeAriaLabel: "树形目录",
  comboboxPlaceholder: "搜索并选择",
  localKnowledgeDomain: "local-knowledge",
};

export const AgentSurfaceLabelsContext = createContext<AiSurfaceAgentLabels>(
  DEFAULT_AI_SURFACE_AGENT_LABELS,
);

export const useAgentSurfaceLabels = (): AiSurfaceAgentLabels =>
  useContext(AgentSurfaceLabelsContext);

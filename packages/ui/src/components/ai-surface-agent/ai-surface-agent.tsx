"use client";

/**
 * AiSurfaceAgent：预装高阶智能体领域渲染器（审批、差异审阅、工具轨迹、产物画布、溯源、层级树与交互数据表）的语义视图容器。
 */
import { useMemo } from "react";
import { AiSurface } from "../ai-surface/index.js";
import {
  AgentSurfaceLabelsContext,
  DEFAULT_AI_SURFACE_AGENT_LABELS,
} from "./ai-surface-agent-0-labels.js";
import { agentSurfaceRenderers } from "./ai-surface-agent-4-registry.js";
import type { AiSurfaceAgentProps } from "./ai-surface-agent.types.js";

export const AiSurfaceAgent = ({ renderers, labels, ...props }: AiSurfaceAgentProps) => {
  const mergedLabels = useMemo(() => ({ ...DEFAULT_AI_SURFACE_AGENT_LABELS, ...labels }), [labels]);
  return (
    <AgentSurfaceLabelsContext.Provider value={mergedLabels}>
      <AiSurface
        {...props}
        labels={mergedLabels}
        renderers={renderers ? [...agentSurfaceRenderers, ...renderers] : agentSurfaceRenderers}
      />
    </AgentSurfaceLabelsContext.Provider>
  );
};

export const AiAgentSurface = AiSurfaceAgent;

export { agentSurfaceRenderers, DEFAULT_AI_SURFACE_AGENT_LABELS };

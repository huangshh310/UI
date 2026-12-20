"use client";

import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { ToolCallsDrawer } from "./tool-access-map.drawer.js";
import { HubConnectorLines } from "./tool-access-map.lines.js";
import { AgentTabs, CenterAgentCard, ToolNodeButton } from "./tool-access-map.parts.js";
import type { MapAgent, ToolAccessMapProps } from "./tool-access-map.types.js";
import { tamFrame, tamRoot } from "./tool-access-map.variants.js";

function stripAccessProps(raw: ToolAccessMapProps) {
  const {
    agents: _a,
    tools: _t,
    agent: _ag,
    defaultAgent: _da,
    onAgentChange: _oa,
    onReplay: _or,
    title: _ti,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function AccessMapGrid(props: {
  tools: ToolAccessMapProps["tools"];
  agent: ToolAccessMapProps["agents"][number];
  accessMap: Map<string, ToolAccessMapProps["agents"][number]["tools"][number]>;
  onOpenTool: (id: string) => void;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const half = Math.ceil(props.tools.length / 2);
  const left = props.tools.slice(0, half);
  const right = props.tools.slice(half);
  const allowedIds = useMemo(() => new Set(props.accessMap.keys()), [props.accessMap]);
  return (
    <div
      ref={gridRef}
      className="relative grid grid-cols-1 gap-3 @min-[36rem]/tam:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] @min-[36rem]/tam:items-center @min-[36rem]/tam:gap-10"
    >
      <HubConnectorLines
        agentId={props.agent.id}
        allowedIds={allowedIds}
        gridRef={gridRef}
        reduced={reduced}
      />
      <div className="flex flex-col gap-2">
        {left.map((tool) => (
          <ToolNodeButton
            key={tool.id}
            tool={tool}
            access={props.accessMap.get(tool.id)}
            onOpen={() => props.onOpenTool(tool.id)}
          />
        ))}
      </div>
      <CenterAgentCard agent={props.agent} />
      <div className="flex flex-col gap-2">
        {right.map((tool) => (
          <ToolNodeButton
            key={tool.id}
            tool={tool}
            access={props.accessMap.get(tool.id)}
            onOpen={() => props.onOpenTool(tool.id)}
          />
        ))}
      </div>
    </div>
  );
}

function countAgentCalls(agent: ToolAccessMapProps["agents"][number]): number {
  return agent.tools.reduce((sum, t) => sum + (t.calls?.length ?? 0), 0);
}

function resolveActiveAgent(agents: ToolAccessMapProps["agents"], id: string) {
  return agents.find((a) => a.id === id) ?? agents[0];
}

function resolveOpened(
  tools: ToolAccessMapProps["tools"],
  openToolId: string | null,
  accessMap: Map<string, ToolAccessMapProps["agents"][number]["tools"][number]>,
) {
  const tool = openToolId ? (tools.find((t) => t.id === openToolId) ?? null) : null;
  const calls = tool ? (accessMap.get(tool.id)?.calls ?? []) : [];
  return { tool, calls };
}

function AccessMapHeader({
  title,
  activeAgent,
  totalTools,
}: {
  title?: string;
  activeAgent: MapAgent;
  totalTools: number;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
      <span className="text-sm font-semibold text-card-foreground">{title ?? "工具权限地图"}</span>
      <span className="text-xs text-muted-foreground tabular-nums">
        {activeAgent.tools.length}/{totalTools} 个可用工具 · {countAgentCalls(activeAgent)} 次调用
      </span>
    </div>
  );
}

function useToolAccessState(raw: ToolAccessMapProps) {
  const [internalAgent, setInternalAgent] = useState(
    () => raw.defaultAgent ?? raw.agents[0]?.id ?? "",
  );
  const [openToolId, setOpenToolId] = useState<string | null>(null);
  const activeAgent = resolveActiveAgent(raw.agents, raw.agent ?? internalAgent);
  const accessMap = useMemo(
    () => new Map((activeAgent?.tools ?? []).map((t) => [t.id, t])),
    [activeAgent],
  );
  const selectAgent = (id: string) => {
    if (raw.agent === undefined) setInternalAgent(id);
    setOpenToolId(null);
    raw.onAgentChange?.(id);
  };
  return { activeAgent, accessMap, openToolId, setOpenToolId, selectAgent };
}

export function ToolAccessMap(raw: ToolAccessMapProps) {
  const { activeAgent, accessMap, openToolId, setOpenToolId, selectAgent } =
    useToolAccessState(raw);
  if (!activeAgent) return null;
  const opened = resolveOpened(raw.tools, openToolId, accessMap);

  return (
    <div
      {...stripAccessProps(raw)}
      data-slot="tool-access-map"
      data-surface={raw.surface ?? "clean"}
      className={cn(tamRoot, raw.className)}
    >
      <div className={tamFrame}>
        <AccessMapHeader
          activeAgent={activeAgent}
          title={raw.title}
          totalTools={raw.tools.length}
        />
        <div className="flex flex-col gap-3 rounded-xl group-data-[surface=classic]/tam:bg-card group-data-[surface=classic]/tam:p-3 group-data-[surface=classic]/tam:ring-1 group-data-[surface=classic]/tam:ring-border/80">
          <AgentTabs activeId={activeAgent.id} agents={raw.agents} onChange={selectAgent} />
          {opened.tool ? (
            <ToolCallsDrawer
              agent={activeAgent}
              calls={opened.calls}
              onBack={() => setOpenToolId(null)}
              onReplay={raw.onReplay}
              tool={opened.tool}
            />
          ) : (
            <AccessMapGrid
              accessMap={accessMap}
              agent={activeAgent}
              onOpenTool={setOpenToolId}
              tools={raw.tools}
            />
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { ContextMapHeader, ContextMapFooter } from "./context-map.parts.js";
import { ContextTreemap } from "./context-map.tiles.js";
import type { ContextMapProps } from "./context-map.types.js";
import { useContextMapState } from "./use-context-map.js";

export const ContextMap = ({
  blocks,
  limit,
  model,
  modelIcon,
  agentSelector,
  compaction,
  view,
  defaultView = "after",
  onViewChange,
  onSelect,
  title = "上下文",
  className,
  ...props
}: ContextMapProps) => {
  const instance = useId();
  const options = { blocks, compaction, view, defaultView, onViewChange, onSelect };
  const state = useContextMapState(options);
  return (
    <section
      aria-label={`${title} ${instance}`}
      data-slot="context-map"
      className={cn("@container flex w-full min-w-0 flex-col font-sans text-foreground", className)}
      {...props}
    >
      <ContextMapHeader
        title={title}
        model={model}
        modelIcon={modelIcon}
        agentSelector={agentSelector}
        used={state.used}
        limit={limit}
        view={compaction ? state.activeView : undefined}
        onViewChange={state.changeView}
      />
      <ContextTreemap
        blocks={state.activeBlocks}
        used={state.used}
        limit={limit}
        selectedId={state.selectedId}
        onSelect={state.selectBlock}
        compaction={state.activeView === "before" ? compaction : undefined}
      />
      {compaction !== undefined && <ContextMapFooter compaction={compaction} saved={state.saved} />}
    </section>
  );
};

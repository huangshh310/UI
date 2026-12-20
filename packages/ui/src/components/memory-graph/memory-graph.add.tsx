import { Popover } from "@base-ui/react/popover";
import { ChevronRight, FolderOpen, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { ToolMark } from "./memory-graph.icons.js";
import type { GraphRuntime, GraphView } from "./memory-graph.model.js";
import { graphPanelStyle } from "./memory-graph.panel.variants.js";
import type { Memory, MemoryGraphLabels, MemoryTool } from "./memory-graph.types.js";

export interface GraphAgentProps {
  graph: GraphRuntime;
  open: (view: GraphView) => void;
  close: () => void;
}

interface EntryLinkProps {
  entry: Memory | MemoryTool;
  open: GraphAgentProps["open"];
  disabledLabel: string;
  label?: string;
}

export function EntryLink({ entry, open, disabledLabel, label }: EntryLinkProps) {
  const memory = "text" in entry;
  return (
    <button
      type="button"
      className={graphPanelStyle.link}
      onClick={() => open({ kind: memory ? "memory" : "tool", id: entry.id })}
    >
      {label && <span className="shrink-0 text-muted-foreground">{label}</span>}
      {!memory && (
        <span aria-hidden="true" className="inline-flex size-3.5 shrink-0 [&_svg]:size-full">
          <ToolMark tool={entry} />
        </span>
      )}
      <span className="line-clamp-2 min-w-0 flex-1">{memory ? entry.text : entry.name}</span>
      {entry.disabled && <span className="shrink-0 text-muted-foreground">{disabledLabel}</span>}
      <ChevronRight
        aria-hidden="true"
        className="size-3 shrink-0 text-muted-foreground rtl:rotate-180"
      />
    </button>
  );
}

function FileDrop({ add, labels }: { add: (files: File[]) => void; labels: MemoryGraphLabels }) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  function accept(files: FileList | null) {
    if (files?.length) add(Array.from(files));
  }
  return (
    <>
      <input
        ref={input}
        hidden
        multiple
        type="file"
        aria-label={labels.addFilesLabel}
        onChange={(event) => {
          accept(event.currentTarget.files);
          event.currentTarget.value = "";
        }}
      />
      <button
        type="button"
        className={graphPanelStyle.drop}
        data-dragging={dragging}
        onClick={() => input.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          if (event.dataTransfer.types.includes("Files")) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          accept(event.dataTransfer.files);
        }}
      >
        <FolderOpen className="me-1 size-4 shrink-0 text-trail-strong" aria-hidden="true" />
        {labels.dropFiles}
        <span className="text-muted-foreground">{labels.or}</span>
        <span className="font-medium text-trail-strong">{labels.chooseFiles}</span>
      </button>
    </>
  );
}

function CatalogTool({
  tool,
  connectLabel,
  connect,
}: {
  tool: MemoryTool;
  connectLabel: string;
  connect: () => void;
}) {
  const access = [tool.access, tool.scope].filter(Boolean).join(" · ");
  return (
    <button type="button" className={graphPanelStyle.connect} onClick={connect}>
      <span className={graphPanelStyle.mark} aria-hidden="true">
        <ToolMark tool={tool} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="sr-only">{connectLabel}</span>
        <span className="block text-[13px] leading-[18px] font-medium">{tool.name}</span>
        {access && <span className="block text-muted-foreground">{access}</span>}
      </span>
      <Plus className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}

function ToolCatalog({
  tools,
  catalog,
  labels,
  onAddTool,
}: Required<Pick<GraphRuntime, "tools" | "catalog" | "onAddTool" | "labels">>) {
  const seen = new Set<string>();
  for (const tool of tools) seen.add(tool.id);
  const available = catalog.filter((tool) => {
    if (seen.has(tool.id)) return false;
    seen.add(tool.id);
    return true;
  });
  return (
    <div>
      <div className="mb-1 font-medium text-muted-foreground">{labels.connectTools}</div>
      {available.length === 0 && (
        <span className="text-muted-foreground">
          {catalog.length ? labels.allToolsConnected : labels.noToolsAvailable}
        </span>
      )}
      {available.map((tool) => (
        <CatalogTool
          key={tool.id}
          tool={tool}
          connectLabel={labels.connect}
          connect={() => onAddTool(tool)}
        />
      ))}
    </div>
  );
}

function GraphAdd({ graph, close }: Omit<GraphAgentProps, "open">) {
  const { onAddTool, onAddFiles, catalog, tools, labels } = graph;
  return (
    <>
      {onAddFiles && (
        <FileDrop
          labels={labels}
          add={(files) => {
            onAddFiles(files);
            close();
          }}
        />
      )}
      {onAddTool && catalog && (
        <ToolCatalog
          tools={tools}
          catalog={catalog}
          labels={labels}
          onAddTool={(tool) => {
            onAddTool(tool);
            close();
          }}
        />
      )}
    </>
  );
}

export function AgentPanel({ graph, open, close }: GraphAgentProps) {
  const { agent, tools, memories, labels } = graph;
  const canAdd = graph.onAddFiles || (graph.onAddTool && graph.catalog);
  return (
    <>
      <Popover.Title className={graphPanelStyle.title}>
        {canAdd ? labels.addResourceTitle(agent.name) : agent.name}
      </Popover.Title>
      {canAdd ? (
        <GraphAdd graph={graph} close={close} />
      ) : (
        <>
          {agent.subtitle && <div className="text-muted-foreground">{agent.subtitle}</div>}
          <div className="text-muted-foreground">
            {labels.memoryCount(memories.length)} · {labels.toolCount(tools.length)}
          </div>
          <div className="-mx-1">
            {memories.map((entry) => (
              <EntryLink
                key={`memory-${entry.id}`}
                entry={entry}
                disabledLabel={labels.disabled}
                open={open}
              />
            ))}
            {tools.map((entry) => (
              <EntryLink
                key={`tool-${entry.id}`}
                entry={entry}
                disabledLabel={labels.disabled}
                open={open}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}

import { Popover } from "@base-ui/react/popover";
import { ChevronRight, FolderOpen, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { ToolMark } from "./memory-graph.icons.js";
import type { GraphView } from "./memory-graph.model.js";
import { graphPanelStyle } from "./memory-graph.panel.variants.js";
import type { Memory, MemoryGraphProps, MemoryTool } from "./memory-graph.types.js";

export interface GraphAgentProps {
  graph: MemoryGraphProps;
  open: (view: GraphView) => void;
  close: () => void;
}

interface EntryLinkProps {
  entry: Memory | MemoryTool;
  open: GraphAgentProps["open"];
  label?: string;
}

export function EntryLink({ entry, open, label }: EntryLinkProps) {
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
      {entry.disabled && <span className="shrink-0 text-muted-foreground">已停用</span>}
      <ChevronRight
        aria-hidden="true"
        className="size-3 shrink-0 text-muted-foreground rtl:rotate-180"
      />
    </button>
  );
}

function FileDrop({ add }: { add: (files: File[]) => void }) {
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
        aria-label="添加文件"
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
        拖放文件<span className="text-muted-foreground">或</span>
        <span className="font-medium text-trail-strong">选择文件</span>
      </button>
    </>
  );
}

function CatalogTool({ tool, connect }: { tool: MemoryTool; connect: () => void }) {
  const access = [tool.access, tool.scope].filter(Boolean).join(" · ");
  return (
    <button type="button" className={graphPanelStyle.connect} onClick={connect}>
      <span className={graphPanelStyle.mark} aria-hidden="true">
        <ToolMark tool={tool} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="sr-only">连接</span>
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
  onAddTool,
}: Required<Pick<MemoryGraphProps, "tools" | "catalog" | "onAddTool">>) {
  const seen = new Set<string>();
  for (const tool of tools) seen.add(tool.id);
  const available = catalog.filter((tool) => {
    if (seen.has(tool.id)) return false;
    seen.add(tool.id);
    return true;
  });
  return (
    <div>
      <div className="mb-1 font-medium text-muted-foreground">连接工具</div>
      {available.length === 0 && (
        <span className="text-muted-foreground">
          {catalog.length ? "目录中的工具均已连接" : "暂无可连接的工具"}
        </span>
      )}
      {available.map((tool) => (
        <CatalogTool key={tool.id} tool={tool} connect={() => onAddTool(tool)} />
      ))}
    </div>
  );
}

function GraphAdd({ graph, close }: Omit<GraphAgentProps, "open">) {
  const { onAddTool, onAddFiles, catalog, tools } = graph;
  return (
    <>
      {onAddFiles && (
        <FileDrop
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
  const { agent, tools, memories } = graph;
  const canAdd = graph.onAddFiles || (graph.onAddTool && graph.catalog);
  return (
    <>
      <Popover.Title className={graphPanelStyle.title}>
        {canAdd ? `为${agent.name}添加资源` : agent.name}
      </Popover.Title>
      {canAdd ? (
        <GraphAdd graph={graph} close={close} />
      ) : (
        <>
          {agent.subtitle && <div className="text-muted-foreground">{agent.subtitle}</div>}
          <div className="text-muted-foreground">
            {memories.length} 条记忆 · {tools.length} 个工具
          </div>
          <div className="-mx-1">
            {memories.map((entry) => (
              <EntryLink key={`memory-${entry.id}`} entry={entry} open={open} />
            ))}
            {tools.map((entry) => (
              <EntryLink key={`tool-${entry.id}`} entry={entry} open={open} />
            ))}
          </div>
        </>
      )}
    </>
  );
}

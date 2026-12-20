import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { ArrowUpRight, Trash2, X } from "lucide-react";
import { Switch } from "../switch/index.js";
import { AgentPanel, EntryLink, type GraphAgentProps } from "./memory-graph.add.js";
import { ArtifactMark, ToolMark } from "./memory-graph.icons.js";
import { isOutdated, toolTime, type GraphRuntime, type GraphView } from "./memory-graph.model.js";
import { graphPanelStyle } from "./memory-graph.panel.variants.js";
import type {
  Memory,
  MemoryArtifact,
  MemoryGraphLabels,
  MemoryTool,
} from "./memory-graph.types.js";

interface GraphPanelProps extends GraphAgentProps {
  view: GraphView;
}

type GraphEntry = Memory | MemoryTool;
type DetailProps = Omit<GraphPanelProps, "view"> & { entry: GraphEntry };

function artifactUrl(href?: string) {
  if (!href) return;
  try {
    const url = new URL(href);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {
    return undefined;
  }
}

function PanelArtifact({ artifact }: { artifact: MemoryArtifact }) {
  const href = artifactUrl(artifact.href);
  const content = (
    <>
      <span
        className="inline-flex size-5 shrink-0 items-center justify-center [&_img]:size-full [&_svg]:size-full"
        aria-hidden="true"
      >
        <ArtifactMark artifact={artifact} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{artifact.name}</span>
        {artifact.kind && (
          <span className="block text-[11px] text-muted-foreground">{artifact.kind}</span>
        )}
      </span>
    </>
  );
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={graphPanelStyle.artifact}>
      {content}
      <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </a>
  ) : (
    <div className={graphPanelStyle.artifact}>{content}</div>
  );
}

function MemoryHeading({ memory, graph }: { memory: Memory; graph: GraphRuntime }) {
  return (
    <>
      <div className="flex min-h-5 flex-wrap items-center gap-1 pe-7 pointer-coarse:min-h-8 pointer-coarse:pe-9">
        <span className={graphPanelStyle.badge}>{memory.tag || graph.labels.memoryBadge}</span>
        {isOutdated(memory, graph.memories) && (
          <span className={cn(graphPanelStyle.badge, "bg-warning/10 text-warning")}>
            {graph.labels.outdated}
          </span>
        )}
      </div>
      <Popover.Title className="m-0 text-[13px] leading-[18px] font-medium whitespace-pre-wrap">
        {memory.text}
      </Popover.Title>
      {memory.artifact && <PanelArtifact artifact={memory.artifact} />}
      {memory.source && <div className="text-muted-foreground">{memory.source}</div>}
    </>
  );
}

function ToolHeading({ tool }: { tool: MemoryTool }) {
  return (
    <>
      <Popover.Title className={graphPanelStyle.title}>
        <span className={graphPanelStyle.mark} aria-hidden="true">
          <ToolMark tool={tool} />
        </span>
        {tool.name}
      </Popover.Title>
      {(tool.access || tool.scope) && (
        <div className="flex flex-wrap gap-1">
          {tool.access && <span className={graphPanelStyle.badge}>{tool.access}</span>}
          {tool.scope && <span className={graphPanelStyle.badge}>{tool.scope}</span>}
        </div>
      )}
      {tool.note && <div className="text-muted-foreground">{tool.note}</div>}
    </>
  );
}

function relationLabel(
  entry: GraphEntry,
  item: Memory,
  labels: MemoryGraphLabels,
  related?: Set<string>,
) {
  if (!("text" in entry)) return item.via === entry.id ? labels.relationFromTool : undefined;
  if (item.id === entry.id) return;
  if (item.replaces === entry.id) return labels.relationUpdatedTo;
  if (entry.replaces === item.id) return labels.relationReplaces;
  if (related?.has(item.id) || item.related?.includes(entry.id)) return labels.relationRelated;
}

function PanelRelations({ entry, graph, open }: Omit<DetailProps, "close">) {
  const { labels } = graph;
  const links = [];
  const memory = "text" in entry;
  const via = memory && entry.via && graph.tools.find((tool) => tool.id === entry.via);
  if (via) {
    links.push(
      <EntryLink
        key="via"
        entry={via}
        label={labels.relationSourceTool}
        disabledLabel={labels.disabled}
        open={open}
      />,
    );
  }
  const related = memory && entry.related ? new Set(entry.related) : undefined;
  for (const item of graph.memories) {
    const label = relationLabel(entry, item, labels, related);
    if (label) {
      links.push(
        <EntryLink
          key={`m-${item.id}`}
          entry={item}
          label={label}
          disabledLabel={labels.disabled}
          open={open}
        />,
      );
    }
  }
  return links.length ? <div className="-mx-1">{links}</div> : null;
}

function entryTime(entry: GraphEntry, graph: GraphRuntime) {
  const memory = "text" in entry;
  const ms = memory ? entry.learned : entry.used;
  if (ms === undefined || !Number.isFinite(ms) || Math.abs(ms) > 8.64e15) return;
  const relative = !memory && toolTime(ms, graph.now, graph.labels);
  const date = relative || graph.formatDate?.(ms) || new Date(ms).toLocaleDateString();
  return memory ? graph.labels.learnedAt(date) : graph.labels.lastUsedAt(date);
}

function entryCount(entry: GraphEntry, labels: MemoryGraphLabels) {
  const memory = "text" in entry;
  const count = memory ? entry.uses : entry.calls;
  if (count === undefined || !Number.isSafeInteger(count) || count < 0) return;
  return memory ? labels.memoryUses(count) : labels.toolCalls(count);
}

function PanelStats({ entry, graph, close }: Omit<DetailProps, "open">) {
  const time = entryTime(entry, graph);
  const count = entryCount(entry, graph.labels);
  const { onForget } = graph;
  const forget =
    "text" in entry && onForget
      ? () => {
          onForget(entry);
          close();
        }
      : undefined;
  if (!time && !count && !forget) return null;
  return (
    <div className={graphPanelStyle.footer}>
      <div className="flex min-w-0 flex-wrap gap-x-2.5 gap-y-0.5">
        {time && <span>{time}</span>}
        {count && <span>{count}</span>}
      </div>
      {forget && (
        <button type="button" className={graphPanelStyle.forget} onClick={forget}>
          <Trash2 aria-hidden="true" className="size-3" />
          {graph.labels.forget}
        </button>
      )}
    </div>
  );
}

function EntryDetail({ entry, graph, open, close }: DetailProps) {
  const memory = "text" in entry;
  const { onToggle, labels } = graph;
  return (
    <>
      {memory ? <MemoryHeading graph={graph} memory={entry} /> : <ToolHeading tool={entry} />}
      <PanelRelations entry={entry} graph={graph} open={open} />
      {onToggle ? (
        <Switch
          size="sm"
          label={memory ? labels.enableMemory : labels.allowToolAccess}
          checked={!entry.disabled}
          onCheckedChange={(value) => onToggle(memory ? "memory" : "tool", entry.id, value)}
          className={graphPanelStyle.toggle}
        />
      ) : (
        entry.disabled && <span className="text-muted-foreground">{labels.disabled}</span>
      )}
      <PanelStats entry={entry} graph={graph} close={close} />
    </>
  );
}

function PanelContent({ graph, view, open, close }: GraphPanelProps) {
  const { labels } = graph;
  if (view.kind === "agent") return <AgentPanel graph={graph} open={open} close={close} />;
  if (view.kind === "more") {
    const memory = view.side === "memory";
    const items = (memory ? graph.memories : graph.tools).slice(5);
    return (
      <>
        <Popover.Title className={graphPanelStyle.title}>
          {memory ? labels.moreMemoriesTitle : labels.moreToolsTitle}
        </Popover.Title>
        <div className="-mx-1">
          {items.map((entry) => (
            <EntryLink key={entry.id} entry={entry} disabledLabel={labels.disabled} open={open} />
          ))}
          {items.length === 0 && (
            <span className="px-1 text-muted-foreground">{labels.noMoreItems}</span>
          )}
        </div>
      </>
    );
  }
  const items = view.kind === "memory" ? graph.memories : graph.tools;
  const entry = items.find((item) => item.id === view.id);
  if (!entry)
    return <Popover.Title className={graphPanelStyle.title}>{labels.entryRemoved}</Popover.Title>;
  return <EntryDetail entry={entry} graph={graph} open={open} close={close} />;
}

export function GraphPanel(props: GraphPanelProps) {
  return (
    <div className={graphPanelStyle.body}>
      <button
        type="button"
        aria-label={props.graph.labels.close}
        className={graphPanelStyle.close}
        onClick={props.close}
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
      <PanelContent {...props} />
    </div>
  );
}

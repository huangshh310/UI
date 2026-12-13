import { cn } from "@matt-ui/utils";
import { loopStates } from "./agent-loop.variants.js";
import type { LoopArtifact, LoopStep } from "./agent-loop.types.js";

const statusMeta = {
  pending: { label: "待处理", kindText: "待处理", pill: "" },
  pass: { label: "通过", kindText: "", pill: "bg-success/15 text-success" },
  fail: { label: "失败", kindText: "", pill: "bg-destructive/15 text-destructive" },
};

function StatusPill({ status }: { status?: LoopArtifact["status"] }) {
  if (!status || status === "pending") return null;
  const tone = statusMeta[status];
  return (
    <span
      className={cn(
        "absolute top-1.5 right-1.5 z-1 rounded-full px-1.5 py-0.5 text-[10px] leading-none font-medium backdrop-blur-xs",
        tone.pill,
      )}
    >
      {tone.label}
    </span>
  );
}

function ThumbContent({ artifact }: { artifact: LoopArtifact }) {
  if (artifact.status === "pending") {
    return <span className="size-full bg-linear-to-br from-muted/70 via-muted/40 to-muted/15" />;
  }
  if (artifact.src) {
    return <img src={artifact.src} alt="" className="size-full object-cover" />;
  }
  if (artifact.preview)
    return (
      <span className="flex size-full items-center justify-center p-2">{artifact.preview}</span>
    );
  if (artifact.kind === "log" && artifact.lines?.length) {
    return (
      <span className="m-1.5 flex size-[calc(100%-12px)] flex-col overflow-hidden rounded-md bg-card p-2 shadow-2xs ring-1 ring-border/60">
        <span className="line-clamp-4 pr-7 font-mono text-[9px] leading-[13px] whitespace-pre-wrap text-muted-foreground">
          {artifact.lines.slice(0, 4).join("\n")}
        </span>
      </span>
    );
  }
  return <span className="size-full bg-linear-to-br from-muted/70 via-muted/40 to-muted/15" />;
}

interface ArtifactsProps {
  artifacts: LoopArtifact[];
  steps: LoopStep[];
  selectedId?: string;
  onOpen: (artifact: LoopArtifact, element: HTMLElement) => void;
}

function ArtifactTile(props: {
  artifact: LoopArtifact;
  step?: string;
  selected: boolean;
  onOpen: (artifact: LoopArtifact, element: HTMLElement) => void;
}) {
  const { artifact, step } = props;
  const status = artifact.status ?? "pending";
  const kindLabel = artifact.kind === "screenshot" ? "截图" : "日志";
  const sub =
    artifact.meta ??
    [status === "pending" ? "待处理" : kindLabel, step].filter(Boolean).join(" · ");
  return (
    <button
      type="button"
      aria-expanded={props.selected}
      className={cn(loopStates.artifact, props.selected && "bg-muted/50 ring-2 ring-ring")}
      onClick={(event) => props.onOpen(artifact, event.currentTarget)}
    >
      <span aria-hidden="true" className={loopStates.thumb}>
        <ThumbContent artifact={artifact} />
        <StatusPill status={artifact.status} />
      </span>
      <span className="flex min-w-0 items-center gap-1.5 px-0.5">
        {artifact.logo ? (
          <span
            className="inline-flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5"
            aria-hidden="true"
          >
            {artifact.logo}
          </span>
        ) : null}
        <span className="truncate text-xs font-medium text-foreground">{artifact.title}</span>
      </span>
      <span className="truncate px-0.5 text-[11px] text-muted-foreground">{sub}</span>
      <span className="sr-only">，{statusMeta[status].label}</span>
    </button>
  );
}

export function LoopArtifacts({ artifacts, steps, selectedId, onOpen }: ArtifactsProps) {
  if (artifacts.length === 0) return null;
  return (
    <div className="flex flex-col gap-3 border-t border-border/75 pt-4">
      <div className="flex items-baseline gap-2">
        <h3 className="m-0 text-xs font-semibold text-foreground">产物</h3>
        <span className="text-xs tabular-nums text-muted-foreground">{artifacts.length}</span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-2.5 @max-[560px]:grid-cols-2">
        {artifacts.map((artifact) => (
          <ArtifactTile
            key={artifact.id}
            artifact={artifact}
            step={steps.find((item) => item.id === artifact.step)?.label}
            selected={selectedId === artifact.id}
            onOpen={onOpen}
          />
        ))}
      </div>
    </div>
  );
}

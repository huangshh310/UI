import { cn } from "@matt-ui/utils";
import { statusBadge } from "./agent-loop.art.js";
import { loopStates } from "./agent-loop.variants.js";
import type { AgentLoopLabels, LoopArtifact, LoopStatus, LoopStep } from "./agent-loop.types.js";

function artifactStatusLabel(
  status: NonNullable<LoopArtifact["status"]>,
  labels: AgentLoopLabels,
): string {
  return {
    pending: labels.artifactPending,
    pass: labels.artifactPass,
    fail: labels.artifactFail,
  }[status];
}

const statusPillClass: Record<"pass" | "fail", string> = {
  pass: "bg-success/15 text-success",
  fail: "bg-destructive/15 text-destructive",
};

function StatusPill({
  status,
  labels,
}: {
  status?: LoopArtifact["status"];
  labels: AgentLoopLabels;
}) {
  if (!status || status === "pending") return null;
  return (
    <span
      className={cn(
        "absolute top-1.5 right-1.5 z-1 rounded-full px-1.5 py-0.5 text-[10px] leading-none font-medium backdrop-blur-xs",
        statusPillClass[status],
      )}
    >
      {artifactStatusLabel(status, labels)}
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
  if (artifact.preview) {
    return (
      <span className="flex size-full items-center justify-center p-2">{artifact.preview}</span>
    );
  }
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
  labels: AgentLoopLabels;
  onOpen: (artifact: LoopArtifact, element: HTMLElement) => void;
}

function ArtifactTile(props: {
  artifact: LoopArtifact;
  step?: string;
  selected: boolean;
  labels: AgentLoopLabels;
  onOpen: (artifact: LoopArtifact, element: HTMLElement) => void;
}) {
  const { artifact, step, labels } = props;
  const status = artifact.status ?? "pending";
  const kindLabel = artifact.kind === "screenshot" ? labels.artifactScreenshot : labels.artifactLog;
  const sub =
    artifact.meta ??
    [status === "pending" ? labels.artifactPending : kindLabel, step].filter(Boolean).join(" · ");
  return (
    <button
      type="button"
      data-slot="agent-loop-artifact"
      aria-expanded={props.selected}
      className={cn(loopStates.artifact, props.selected && "bg-muted/50 ring-2 ring-ring")}
      onClick={(event) => props.onOpen(artifact, event.currentTarget)}
    >
      <span aria-hidden="true" className={loopStates.thumb}>
        <ThumbContent artifact={artifact} />
        <StatusPill status={artifact.status} labels={labels} />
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
      <span className="sr-only">，{artifactStatusLabel(status, labels)}</span>
    </button>
  );
}

export function LoopArtifacts({ artifacts, steps, selectedId, labels, onOpen }: ArtifactsProps) {
  if (artifacts.length === 0) return null;
  return (
    <div
      data-slot="agent-loop-artifacts"
      className="flex flex-col gap-3 border-t border-border/75 pt-4"
    >
      <div className="flex items-baseline gap-2">
        <h3 className="m-0 text-xs font-semibold text-foreground">{labels.artifactsTitle}</h3>
        <span className="text-xs tabular-nums text-muted-foreground">{artifacts.length}</span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-2.5 @max-[560px]:grid-cols-2">
        {artifacts.map((artifact) => (
          <ArtifactTile
            key={artifact.id}
            artifact={artifact}
            step={steps.find((item) => item.id === artifact.step)?.label}
            selected={selectedId === artifact.id}
            labels={labels}
            onOpen={onOpen}
          />
        ))}
      </div>
    </div>
  );
}

function artifactTone(
  status: "pass" | "fail" | "pending",
  labels: AgentLoopLabels,
): { status: LoopStatus; text: string } {
  const map: Record<"pass" | "fail" | "pending", { status: LoopStatus; text: string }> = {
    pass: { status: "done", text: labels.artifactPass },
    fail: { status: "failed", text: labels.artifactFail },
    pending: { status: "queued", text: labels.artifactPending },
  };
  return map[status];
}

function ArtifactPreview({ artifact }: { artifact: LoopArtifact }) {
  if (artifact.src)
    return <img src={artifact.src} alt="" className="rounded-lg ring-1 ring-border" />;
  if (artifact.preview) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center rounded-lg bg-muted/50 p-3 ring-1 ring-border/70">
        {artifact.preview}
      </div>
    );
  }
  if (!artifact.lines?.length) return null;
  return (
    <pre className="m-0 max-h-44 overflow-auto rounded-lg bg-muted/60 p-2.5 font-mono text-[10px] leading-4 text-foreground">
      {artifact.lines.join("\n")}
    </pre>
  );
}

export function ArtifactDetail({
  artifact,
  steps,
  labels,
}: {
  artifact: LoopArtifact;
  steps: LoopStep[];
  labels: AgentLoopLabels;
}) {
  const tone = artifactTone(artifact.status ?? "pending", labels);
  const stepLabel = steps.find((item) => item.id === artifact.step)?.label;
  const subtitle = artifact.detail ?? [stepLabel, artifact.meta].filter(Boolean).join(" · ");
  const kindText = artifact.kind === "screenshot" ? labels.artifactScreenshot : labels.artifactLog;
  return (
    <>
      <div className="flex items-center gap-2">
        <span className={statusBadge("queued")}>{kindText}</span>
        <span className={statusBadge(tone.status)}>{tone.text}</span>
      </div>
      <span className={loopStates.panelTitle}>{artifact.title}</span>
      {subtitle ? <p className="m-0 text-[11px] text-muted-foreground">{subtitle}</p> : null}
      <ArtifactPreview artifact={artifact} />
    </>
  );
}

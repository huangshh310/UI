import { cn } from "@matt-ui/utils";
import { useEffect, useId, useRef, type RefObject } from "react";
import { OverlapPixelMark } from "./agent-overlap-map.art.js";
import {
  severityLabel,
  type NormalizedConflict,
  type OverlapAgentNode,
  type OverlapModel,
} from "./agent-overlap-map.model.js";
import type { AgentOverlapMapLabels, OverlapHarness } from "./agent-overlap-map.types.js";
import { overlapStyles, SEVERITY_BADGE } from "./agent-overlap-map.variants.js";

export interface OverlapAnchor {
  x: number;
  y: number;
  above: boolean;
}

function useDetailDismiss(
  panelRef: RefObject<HTMLDialogElement | null>,
  triggerRef: RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
      triggerRef.current?.focus();
    };
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target || panelRef.current?.contains(target)) return;
      if (triggerRef.current?.contains(target)) return;
      onClose();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [onClose, panelRef, triggerRef]);
}

function ConflictSideRow({
  agent,
  harnesses,
}: {
  agent: OverlapAgentNode;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
}) {
  const logo = agent.harness ? harnesses?.[agent.harness]?.logo : undefined;
  return (
    <div className="flex min-w-0 items-center gap-2 text-xs">
      <OverlapPixelMark seed={agent.key} hue={agent.hue} />
      <span className="shrink-0 font-semibold text-foreground" dir="auto">
        {agent.firstName}
      </span>
      {logo ? (
        <span className="inline-flex size-3.5 shrink-0 items-center justify-center [&>svg]:size-3.5">
          {logo}
        </span>
      ) : null}
      <span className="truncate text-muted-foreground" dir="auto">
        {agent.agentName}
      </span>
    </div>
  );
}

function ConflictDetailBody({
  conflict,
  model,
  harnesses,
  labels,
  titleId,
}: {
  conflict: NormalizedConflict;
  model: OverlapModel;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  labels: AgentOverlapMapLabels;
  titleId: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex h-6 max-w-[160px] items-center rounded-md px-2 text-[11px] font-medium",
            SEVERITY_BADGE[conflict.severity],
          )}
        >
          <span className="truncate">{conflict.label}</span>
        </span>
        <span className="shrink-0 text-[11px] text-muted-foreground">
          {severityLabel(conflict.severity, labels)}
        </span>
      </div>
      <p id={titleId} className="m-0 text-[13px] leading-relaxed font-medium text-foreground">
        {conflict.title}
      </p>
      <div className="flex flex-col gap-1.5 border-t border-border/65 pt-2.5">
        {conflict.agentKeys.map((key) => {
          const agent = model.agents.get(key);
          return agent ? <ConflictSideRow key={key} agent={agent} harnesses={harnesses} /> : null;
        })}
      </div>
    </div>
  );
}

function AgentHeader({
  agent,
  harnesses,
  titleId,
}: {
  agent: OverlapAgentNode;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  titleId: string;
}) {
  const logo = agent.harness ? harnesses?.[agent.harness]?.logo : undefined;
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5">
        <OverlapPixelMark seed={agent.key} hue={agent.hue} />
      </span>
      <div className="min-w-0 flex-1">
        <h3 id={titleId} className="m-0 truncate text-sm font-semibold text-foreground" dir="auto">
          {agent.person.name}
        </h3>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          {logo ? (
            <span className="inline-flex size-3.5 shrink-0 items-center justify-center [&>svg]:size-3.5">
              {logo}
            </span>
          ) : null}
          <span className="truncate" dir="auto">
            {agent.agentName}
          </span>
        </div>
      </div>
    </div>
  );
}

function AgentDetailBody({
  agent,
  model,
  harnesses,
  titleId,
}: {
  agent: OverlapAgentNode;
  model: OverlapModel;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  titleId: string;
}) {
  const list = model.conflicts.filter((c) => agent.conflictIds.includes(c.id));
  return (
    <div className="flex flex-col gap-2.5">
      <AgentHeader agent={agent} harnesses={harnesses} titleId={titleId} />
      {agent.person.note ? (
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{agent.person.note}</p>
      ) : null}
      <div className="flex flex-col gap-2 border-t border-border/65 pt-2.5">
        {list.map((c) => (
          <div key={c.id} className="grid grid-cols-[auto_1fr] items-start gap-2">
            <span
              className={cn(
                "inline-flex h-5 max-w-[96px] items-center rounded-md px-1.5 text-[11px] font-medium",
                SEVERITY_BADGE[c.severity],
              )}
            >
              <span className="truncate">{c.label}</span>
            </span>
            <span className="line-clamp-2 text-xs leading-snug text-foreground">{c.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface DetailProps {
  conflict: NormalizedConflict | null;
  agent: OverlapAgentNode | null;
  model: OverlapModel;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  labels: AgentOverlapMapLabels;
  anchor: OverlapAnchor;
  triggerRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}

export function OverlapDetail({
  conflict,
  agent,
  model,
  harnesses,
  labels,
  anchor,
  triggerRef,
  onClose,
}: DetailProps) {
  const panelRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useDetailDismiss(panelRef, triggerRef, onClose);
  if (!conflict && !agent) return null;

  return (
    <dialog
      ref={panelRef}
      open
      data-slot="agent-overlap-map-detail"
      aria-labelledby={titleId}
      style={{
        left: anchor.x,
        top: anchor.y,
        transform: anchor.above ? "translateY(-100%)" : undefined,
      }}
      className={overlapStyles.dialog}
    >
      {conflict ? (
        <ConflictDetailBody
          conflict={conflict}
          model={model}
          harnesses={harnesses}
          labels={labels}
          titleId={titleId}
        />
      ) : agent ? (
        <AgentDetailBody agent={agent} model={model} harnesses={harnesses} titleId={titleId} />
      ) : null}
    </dialog>
  );
}

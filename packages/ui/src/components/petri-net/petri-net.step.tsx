import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { Check, CircleDashed, CircleDot } from "lucide-react";
import { petriCardHeight, petriCardWidth, type PetriLayout } from "./petri-net.layout.js";
import {
  petriInputReady,
  petriReadyCount,
  petriStatus,
  type PetriState,
  type PetriStepModel,
  type PetriSurface,
} from "./petri-net.model.js";
import type { PetriNetLabels, PetriStatus } from "./petri-net.types.js";
import { petriStates, petriSurfaces } from "./petri-net.variants.js";

interface PetriStepProps {
  step: PetriStepModel;
  layout: PetriLayout;
  state: PetriState;
  surface: PetriSurface;
  labels: PetriNetLabels;
  onStart?: () => void;
}

function PetriPixels({ id }: { id: string }) {
  let bits = 0;
  for (const char of id) bits = (bits * 31 + char.charCodeAt(0)) | 0;
  return (
    <svg viewBox="0 0 11 11" className="size-3.5 fill-current" aria-hidden="true">
      {Array.from({ length: 9 }, (_, index) => {
        const col = index % 3;
        const row = Math.floor(index / 3);
        const mask = 1 << (2 * row + (col % 2));
        if (index !== 4 && index !== 6 && index !== 8 && !(bits & mask)) return null;
        return <rect key={index} x={4 * col} y={4 * row} width="3" height="3" rx="0.5" />;
      })}
    </svg>
  );
}

function PetriActorGlyph({ step }: { step: PetriStepModel }) {
  if (step.person?.photo) {
    return <img alt="" src={step.person.photo} className="block size-full object-cover" />;
  }
  if (step.person) return <>{Array.from(step.person.name)[0]}</>;
  return <PetriPixels id={step.agent?.id ?? step.id} />;
}

function PetriActor({ step, large }: { step: PetriStepModel; large: boolean }) {
  const actorColor = step.person ? undefined : (step.agent?.color ?? step.paletteColor);
  return (
    <span
      aria-hidden="true"
      style={{ color: actorColor }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden bg-current/10 font-medium",
        large ? "size-7 rounded-lg" : "size-5 rounded-md",
        step.person ? "rounded-full text-warning" : step.colorClass,
      )}
    >
      <PetriActorGlyph step={step} />
    </span>
  );
}

function PetriProgress({ ready, total, label }: { ready: number; total: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground tabular-nums">
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 -rotate-90 fill-none">
        <circle cx="6" cy="6" r="4.5" stroke="currentColor" opacity="0.25" strokeWidth="1.3" />
        <circle
          cx="6"
          cy="6"
          r="4.5"
          stroke="currentColor"
          strokeWidth="1.3"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={total ? 1 - ready / total : 0}
        />
      </svg>
      {label}
    </span>
  );
}

function PetriStepInfo({ step, layout, state, labels }: PetriStepProps) {
  return (
    <dl className="m-0 grid grid-cols-[44px_minmax(0,1fr)] gap-2 rounded-lg bg-muted/65 p-2.5 text-[12px] leading-4 ring-1 ring-border ring-inset">
      <dt className="text-muted-foreground">{labels.inputsLabel}</dt>
      <dd className="m-0 flex min-w-0 flex-col gap-1">
        {step.inputs.length === 0 && labels.none}
        {step.inputs.map((id, index) => {
          const ready = petriInputReady(step, index, state);
          const Icon = ready ? CircleDot : CircleDashed;
          return (
            <span
              key={`${index}-${id}`}
              className={cn("flex items-start gap-1.5", !ready && "text-muted-foreground")}
            >
              <Icon aria-hidden="true" className="mt-0.5 size-3 shrink-0" />
              <span className="sr-only">{ready ? labels.inputReady : labels.inputPending}</span>
              <span>{layout.byId.get(id)?.label ?? id}</span>
            </span>
          );
        })}
      </dd>
      <dt className="text-muted-foreground">{labels.outputsLabel}</dt>
      <dd className="m-0 flex min-w-0 flex-col gap-1">
        {step.outputs.length === 0 && labels.none}
        {step.outputs.map((id, index) => (
          <span key={`${index}-${id}`}>{layout.byId.get(id)?.label ?? id}</span>
        ))}
      </dd>
    </dl>
  );
}

function PetriDetails(props: PetriStepProps & { status: PetriStatus; actor: string }) {
  const { step, actor, status, onStart, surface, labels } = props;
  const badgeTone = petriStates[status].tone;
  const badgeLabel = labels.status[status];
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner sideOffset={9} collisionPadding={12} className="z-(--ui-z-popover)">
        <BasePopover.Popup
          data-slot="petri-details"
          className="box-border flex max-h-[var(--available-height)] w-[280px] max-w-[calc(100vw-24px)] flex-col gap-2.5 overflow-y-auto rounded-2xl bg-popover p-3 font-sans text-[13px] leading-4 wrap-anywhere text-popover-foreground shadow-lg ring-1 ring-border outline-none [&_*]:box-border"
        >
          <div className="flex items-center gap-2.5">
            <PetriActor step={step} large />
            <div className="min-w-0 flex-1">
              <BasePopover.Title className="m-0 text-[13px] font-medium">
                {step.label}
              </BasePopover.Title>
              <span className="text-[12px] text-muted-foreground">{actor}</span>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-md bg-current/10 px-1.5 py-0.5 text-[11px]",
                badgeTone,
              )}
            >
              {badgeLabel}
            </span>
          </div>
          <PetriStepInfo {...props} />
          {onStart && (status === "approval" || status === "ready") && (
            <BasePopover.Close
              onClick={onStart}
              className={cn(
                "m-0 inline-flex min-h-8 cursor-pointer appearance-none items-center justify-center border-0 bg-foreground px-3 py-1.5 font-sans text-[12px] font-medium text-background outline-none hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-foreground/80 pointer-coarse:min-h-11",
                petriSurfaces[surface].action,
              )}
            >
              {step.person ? labels.approve : labels.trigger}
            </BasePopover.Close>
          )}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

interface PetriFaceProps {
  step: PetriStepModel;
  surface: PetriSurface;
  status: PetriStatus;
  actor: string;
  ready: number;
  labels: PetriNetLabels;
}

function PetriFace({ step, surface, status, actor, ready, labels }: PetriFaceProps) {
  const badgeTone = petriStates[status].tone;
  const badgeLabel = labels.status[status];
  const styles = petriSurfaces[surface];
  return (
    <>
      {status === "working" && (
        <span
          aria-hidden="true"
          data-slot="petri-work"
          className="pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-trail/10 to-transparent"
        />
      )}
      <span className="flex min-w-0 items-center gap-2 text-[12px] leading-5 text-muted-foreground">
        <PetriActor step={step} large={false} />
        <span className="truncate">{actor}</span>
      </span>
      <span className={cn("truncate text-[14px] leading-5", styles.label)}>{step.label}</span>
      <span className="flex items-center justify-between text-[11.5px] leading-[17px]">
        <PetriProgress
          ready={ready}
          total={step.inputs.length}
          label={labels.inputsProgress(ready, step.inputs.length)}
        />
        {status === "waiting" ? (
          <span className="sr-only">{badgeLabel}</span>
        ) : (
          <span className={cn("inline-flex items-center gap-1", styles.badge, badgeTone)}>
            {status === "done" && <Check aria-hidden="true" className="size-2.5" />}
            {badgeLabel}
          </span>
        )}
      </span>
    </>
  );
}

export function PetriStep(props: PetriStepProps) {
  const { layout, state, step, surface, labels } = props;
  const { x, y } = layout.center(step);
  const actor = step.person?.name ?? step.agent?.name ?? labels.defaultActor;
  const ready = petriReadyCount(step, state);
  const status = petriStatus(step, state, ready);
  return (
    <BasePopover.Root>
      <BasePopover.Trigger
        data-slot="petri-step"
        data-status={status}
        style={{ left: x, top: y, width: petriCardWidth, height: petriCardHeight }}
        className={cn(
          "absolute m-0 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none flex-col justify-between overflow-hidden border-0 px-3 py-3 text-left font-sans font-normal text-card-foreground outline-none hover:ring-input focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:shadow-none data-popup-open:ring-input",
          petriSurfaces[surface].step,
          status === "approval" && "bg-context-tools/10 ring-context-tools/50",
          status === "starting" && "bg-linear-to-r from-trail/10 to-transparent",
          status === "sending" && "bg-linear-to-l from-trail/10 to-transparent",
        )}
      >
        <PetriFace
          step={step}
          surface={surface}
          actor={actor}
          status={status}
          ready={state.active.has(step.id) ? step.inputs.length : ready}
          labels={labels}
        />
      </BasePopover.Trigger>
      <PetriDetails {...props} actor={actor} status={status} />
    </BasePopover.Root>
  );
}

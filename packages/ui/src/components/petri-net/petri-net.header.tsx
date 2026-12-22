"use client";

import { cn } from "@matt-ui/utils";
import { CircleCheck, Pause, Play, RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import {
  petriReadyCount,
  type PetriState,
  type PetriStepModel,
  type PetriSurface,
} from "./petri-net.model.js";
import type { PetriNetLabels } from "./petri-net.types.js";
import { petriSurfaces } from "./petri-net.variants.js";

export interface PetriControlsProps {
  state: PetriState;
  initial: PetriState;
  paused: boolean;
  surface: PetriSurface;
  labels: PetriNetLabels;
  loop: boolean;
  onTogglePause: () => void;
  onReset: () => void;
}

export function PetriControls(props: PetriControlsProps) {
  const { state, initial, paused, surface, labels, loop, onTogglePause, onReset } = props;
  const playLabel = paused ? labels.play : labels.pause;
  const PlayIcon = paused ? Play : Pause;
  const playable = state.queue.length > 0 || state.active.size > 0 || loop;
  const control = cn(
    "m-0 inline-flex size-7 cursor-pointer appearance-none items-center justify-center border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-foreground/10 pointer-coarse:size-11",
    petriSurfaces[surface].control,
  );
  return (
    <div className="flex items-center gap-0.5">
      {initial.queue.length > 0 && playable && (
        <button
          type="button"
          title={playLabel}
          aria-label={playLabel}
          className={control}
          onClick={onTogglePause}
        >
          <PlayIcon aria-hidden="true" className="size-3 fill-current" />
        </button>
      )}
      <button
        type="button"
        title={labels.reset}
        aria-label={labels.reset}
        className={control}
        onClick={onReset}
      >
        <RotateCw aria-hidden="true" className="size-3" />
      </button>
    </div>
  );
}

export function PetriCounters({
  state,
  steps,
  labels,
}: {
  state: PetriState;
  steps: Map<string, PetriStepModel>;
  labels: PetriNetLabels;
}) {
  let total = 0;
  for (const count of state.tokens.values()) total += count;
  for (const [id, phase] of state.active) {
    const step = steps.get(id)!;
    total += phase === "sending" ? step.outputs.length : step.inputs.length;
  }
  return (
    <div className="flex flex-wrap items-center gap-3 text-[12px] text-muted-foreground tabular-nums">
      <span className="inline-flex items-center gap-1.5">
        <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 fill-current">
          <path d="M4 1h4v4H4zM1 7h4v4H1zM7 7h4v4H7z" />
        </svg>
        <span className="font-medium text-foreground">{total}</span>
        {labels.tokens}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <CircleCheck aria-hidden="true" className="size-3.5" />
        <span className="font-medium text-foreground">
          {state.done.size}/{steps.size}
        </span>
        {labels.fired}
      </span>
    </div>
  );
}

export function PetriTitle({
  headingId,
  title,
  surface,
}: {
  headingId: string;
  title: ReactNode;
  surface: PetriSurface;
}) {
  return (
    <h2
      id={headingId}
      title={typeof title === "string" ? title : undefined}
      className={cn(
        "m-0 flex min-w-0 flex-1 items-center gap-2 text-[13.5px] leading-5 @max-[460px]:flex-none @max-[460px]:basis-full",
        petriSurfaces[surface].heading,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 14 14" className="size-3.5 shrink-0 fill-trail">
        {Array.from({ length: 9 }, (_, i) => (
          <rect
            key={i}
            x={(i % 3) * 5}
            y={Math.floor(i / 3) * 5}
            width="3.5"
            height="3.5"
            opacity={0.3 + i * 0.085}
          />
        ))}
      </svg>
      <span className="truncate">{title}</span>
    </h2>
  );
}

export function petriAnnouncement(
  state: PetriState,
  paused: boolean,
  steps: Map<string, PetriStepModel>,
  labels: PetriNetLabels,
) {
  const messages: string[] = [];
  if (paused) messages.push(labels.announcePaused);
  if (state.last !== undefined)
    messages.push(labels.announceCompleted(steps.get(state.last)!.label));
  for (const step of steps.values()) {
    if (state.active.has(step.id)) messages.push(labels.announceWorking(step.label));
    else if (step.person && petriReadyCount(step, state) === step.inputs.length) {
      messages.push(labels.announceWaitingApproval(step.label, step.person.name));
    }
  }
  return messages.join("，");
}

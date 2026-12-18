"use client";

import { cn } from "@matt-ui/utils";
import { CircleCheck, Pause, Play, RotateCw } from "lucide-react";
import { type Dispatch, useId, useMemo, useReducer, useState } from "react";
import { PetriBoard } from "./petri-net.canvas.js";
import { PetriClocks } from "./petri-net.clocks.js";
import { buildPetriLayout } from "./petri-net.layout.js";
import {
  buildPetriSteps,
  initialPetriState,
  type PetriAction,
  petriReadyCount,
  petriReducer,
  type PetriState,
  type PetriStepModel,
  type PetriSurface,
} from "./petri-net.model.js";
import type { PetriNetProps } from "./petri-net.types.js";
import { petriMotion, petriSurfaces } from "./petri-net.variants.js";

interface PetriHeaderProps {
  headingId: string;
  name: string;
  state: PetriState;
  initial: PetriState;
  dispatch: Dispatch<PetriAction>;
  surface: PetriSurface;
  steps: Map<string, PetriStepModel>;
  loop: boolean;
}

function PetriControls({ state, initial, dispatch, surface, loop }: PetriHeaderProps) {
  const playLabel = state.paused ? "继续" : "暂停";
  const PlayIcon = state.paused ? Play : Pause;
  const playable = state.queue.length > 0 || state.active.size > 0 || loop;
  const control = cn(
    "m-0 inline-flex size-7 cursor-pointer appearance-none items-center justify-center border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:bg-foreground/10 pointer-coarse:size-11",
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
          onClick={() => dispatch({ type: "toggle" })}
        >
          <PlayIcon aria-hidden="true" className="size-3 fill-current" />
        </button>
      )}
      <button
        type="button"
        title="重置"
        aria-label="重置"
        className={control}
        onClick={() => dispatch({ type: "reset", initial })}
      >
        <RotateCw aria-hidden="true" className="size-3" />
      </button>
    </div>
  );
}

function PetriCounters({ state, steps }: PetriHeaderProps) {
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
        <span className="font-medium text-foreground">{total}</span>令牌
      </span>
      <span className="inline-flex items-center gap-1.5">
        <CircleCheck aria-hidden="true" className="size-3.5" />
        <span className="font-medium text-foreground">
          {state.done.size}/{steps.size}
        </span>
        已触发
      </span>
    </div>
  );
}

function PetriHeader(props: PetriHeaderProps) {
  const { surface, headingId, name } = props;
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 pt-3.5 pb-2.5 @[460px]:px-4">
      <h2
        id={headingId}
        title={name}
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
        <span className="truncate">{name}</span>
      </h2>
      <PetriCounters {...props} />
      <PetriControls {...props} />
    </header>
  );
}

function petriAnnouncement({ state, steps }: PetriHeaderProps) {
  const messages: string[] = [];
  if (state.paused) messages.push("已暂停");
  if (state.last !== undefined) messages.push(`${steps.get(state.last)!.label}已完成`);
  for (const step of steps.values()) {
    if (state.active.has(step.id)) messages.push(`${step.label}工作中`);
    else if (step.person && petriReadyCount(step, state) === step.inputs.length) {
      messages.push(`${step.label}等待${step.person.name}审批`);
    }
  }
  return messages.join("，");
}

function PetriSession(props: PetriNetProps) {
  const {
    name,
    places,
    transitions,
    run,
    pace = 650,
    surface = "clean",
    loop = true,
    onFire,
    className,
    ...rest
  } = props;
  const headingId = useId();
  const [initial] = useState(() => initialPetriState({ name, places, transitions, run }));
  const [state, dispatch] = useReducer(petriReducer, initial);
  const steps = useMemo(() => buildPetriSteps(transitions), [transitions]);
  const layout = useMemo(() => buildPetriLayout(places, transitions), [places, transitions]);
  const header = { headingId, name, state, initial, dispatch, surface, steps, loop };
  return (
    <section
      aria-labelledby={headingId}
      data-slot="petri-net"
      data-surface={surface}
      data-paused={state.paused}
      className={cn(
        "@container relative mx-auto box-border w-full min-w-0 font-sans text-[13px] leading-5 text-card-foreground shadow-sm [&_*]:box-border",
        petriSurfaces[surface].root,
        className,
      )}
      {...rest}
    >
      <style>{petriMotion}</style>
      <PetriHeader {...header} />
      <PetriBoard {...header} layout={layout} pace={pace} />
      <PetriClocks key={state.round} {...header} onFire={onFire} pace={pace} />
      <output className="sr-only" aria-live="polite">
        {petriAnnouncement(header)}
      </output>
    </section>
  );
}

export function PetriNet(props: PetriNetProps) {
  const { places, transitions, run } = props;
  // 仅拓扑、初始标记或计划变化时重新开始，父组件更新文案、回调或重建数组不影响进度。
  const key = useMemo(
    () =>
      JSON.stringify([
        places.map(({ id, tokens }) => [id, tokens]),
        transitions.map(({ id, inputs, outputs }) => [id, inputs, outputs]),
        run,
      ]),
    [places, transitions, run],
  );
  return <PetriSession key={key} {...props} />;
}

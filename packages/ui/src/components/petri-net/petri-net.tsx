"use client";

import { cn } from "@matt-ui/utils";
import {
  type ComponentProps,
  type Dispatch,
  type ReactNode,
  useId,
  useMemo,
  useReducer,
  useState,
} from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { PetriBoard } from "./petri-net.canvas.js";
import { PetriClocks } from "./petri-net.clocks.js";
import { petriAnnouncement, PetriControls, PetriCounters, PetriTitle } from "./petri-net.header.js";
import { buildPetriLayout } from "./petri-net.layout.js";
import {
  buildPetriSteps,
  initialPetriState,
  mergePetriLabels,
  type PetriAction,
  petriReducer,
  type PetriState,
  type PetriSurface,
} from "./petri-net.model.js";
import type {
  PetriNetBaseProps,
  PetriNetData,
  PetriNetLabels,
  PetriNetProps,
} from "./petri-net.types.js";
import { petriMotion, petriSurfaces } from "./petri-net.variants.js";

const ROOT_BASE_CLASS =
  "@container relative mx-auto box-border w-full min-w-0 font-sans text-[13px] leading-5 text-card-foreground shadow-sm [&_*]:box-border";
const HEADER_CLASS =
  "flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 pt-3.5 pb-2.5 @[460px]:px-4";

function extractSectionProps<TSource>(props: PetriNetProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    loop: _loop,
    pace: _pace,
    paused: _paused,
    defaultPaused: _defaultPaused,
    onPausedChange: _onPausedChange,
    onFire: _onFire,
    onReset: _onReset,
    palette: _palette,
    surface: _surface,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface PetriSessionProps {
  props: PetriNetBaseProps;
  data: PetriNetData;
  headingId: string;
  title: ReactNode;
  surface: PetriSurface;
  labels: PetriNetLabels;
  sectionRest: Omit<ComponentProps<"section">, "children" | "title">;
}

function usePetriSessionState(props: PetriNetBaseProps, data: PetriNetData) {
  const [initial] = useState(() => initialPetriState(data, props.defaultPaused ?? false));
  const [state, dispatch]: [PetriState, Dispatch<PetriAction>] = useReducer(petriReducer, initial);
  const steps = useMemo(
    () => buildPetriSteps(data.transitions, props.palette),
    [data.transitions, props.palette],
  );
  const layout = useMemo(
    () => buildPetriLayout(data.places, data.transitions),
    [data.places, data.transitions],
  );
  const paused = props.paused ?? state.paused;
  const handleTogglePause = () => {
    if (props.paused === undefined) dispatch({ type: "toggle" });
    props.onPausedChange?.(!paused);
  };
  const handleReset = () => {
    dispatch({ type: "reset", initial });
    props.onReset?.();
  };
  return { initial, state, dispatch, steps, layout, paused, handleTogglePause, handleReset };
}

function PetriSessionHeader({
  headingId,
  title,
  surface,
  labels,
  loop,
  session,
}: {
  headingId: string;
  title: ReactNode;
  surface: PetriSurface;
  labels: PetriNetLabels;
  loop: boolean;
  session: ReturnType<typeof usePetriSessionState>;
}) {
  return (
    <header data-slot="petri-header" className={HEADER_CLASS}>
      <PetriTitle headingId={headingId} title={title} surface={surface} />
      <PetriCounters state={session.state} steps={session.steps} labels={labels} />
      <PetriControls
        state={session.state}
        initial={session.initial}
        paused={session.paused}
        surface={surface}
        labels={labels}
        loop={loop}
        onTogglePause={session.handleTogglePause}
        onReset={session.handleReset}
      />
    </header>
  );
}

function PetriSessionRuntime({
  session,
  pace,
  loop,
  labels,
  onFire,
}: {
  session: ReturnType<typeof usePetriSessionState>;
  pace: number;
  loop: boolean;
  labels: PetriNetLabels;
  onFire?: (id: string) => void;
}) {
  return (
    <>
      <PetriClocks
        key={session.state.round}
        state={session.state}
        initial={session.initial}
        steps={session.steps}
        dispatch={session.dispatch}
        paused={session.paused}
        pace={pace}
        loop={loop}
        onFire={onFire}
      />
      <output className="sr-only" aria-live="polite">
        {petriAnnouncement(session.state, session.paused, session.steps, labels)}
      </output>
    </>
  );
}

function PetriSession(p: PetriSessionProps) {
  const { props, data, headingId, title, surface, labels, sectionRest } = p;
  const pace = props.pace ?? 650;
  const loop = props.loop ?? true;
  const s = usePetriSessionState(props, data);

  return (
    <section
      aria-labelledby={headingId}
      data-slot="petri-net"
      data-surface={surface}
      data-status="success"
      data-paused={s.paused}
      className={cn(ROOT_BASE_CLASS, petriSurfaces[surface].root, props.className)}
      {...sectionRest}
    >
      <style>{petriMotion}</style>
      <PetriSessionHeader
        headingId={headingId}
        title={title}
        surface={surface}
        labels={labels}
        loop={loop}
        session={s}
      />
      <PetriBoard
        layout={s.layout}
        steps={s.steps}
        state={s.state}
        surface={surface}
        labels={labels}
        pace={pace}
        dispatch={s.dispatch}
        allowManualFire={Boolean(props.onFire)}
      />
      <PetriSessionRuntime
        session={s}
        pace={pace}
        loop={loop}
        labels={labels}
        onFire={props.onFire}
      />
    </section>
  );
}

function PetriStateShell({
  props,
  status,
  headingId,
  title,
  surface,
  labels,
  sectionRest,
}: {
  props: PetriNetBaseProps;
  status: DataStatus;
  headingId: string;
  title: ReactNode;
  surface: PetriSurface;
  labels: PetriNetLabels;
  sectionRest: Omit<ComponentProps<"section">, "children" | "title">;
}) {
  return (
    <section
      aria-labelledby={headingId}
      aria-busy={status === "loading" || undefined}
      data-slot="petri-net"
      data-surface={surface}
      data-status={status}
      className={cn(ROOT_BASE_CLASS, petriSurfaces[surface].root, props.className)}
      {...sectionRest}
    >
      <header data-slot="petri-header" className={HEADER_CLASS}>
        <PetriTitle headingId={headingId} title={title} surface={surface} />
      </header>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className="px-4 py-6"
      />
    </section>
  );
}

function computeTopologyKey(data: PetriNetData | undefined): string {
  if (!data) return "empty";
  return JSON.stringify([
    data.places.map(({ id, tokens }) => [id, tokens]),
    data.transitions.map(({ id, inputs, outputs }) => [id, inputs, outputs]),
    data.run,
  ]);
}

export function PetriNet<TSource = PetriNetData>(props: PetriNetProps<TSource>) {
  const adapted = useAdaptedData(props);
  const isEmpty = !adapted || (adapted.places.length === 0 && adapted.transitions.length === 0);
  const status = resolveDataStatus(props.status, isEmpty);
  const surface = props.surface ?? "clean";
  const labels = useMemo(() => mergePetriLabels(props.labels), [props.labels]);
  const headingId = useId();
  const title = props.title ?? adapted?.name ?? labels.title;
  const sectionRest = extractSectionProps(props);
  const topoKey = useMemo(() => computeTopologyKey(adapted), [adapted]);

  if (status === "success" && adapted) {
    return (
      <PetriSession
        key={topoKey}
        props={props}
        data={adapted}
        headingId={headingId}
        title={title}
        surface={surface}
        labels={labels}
        sectionRest={sectionRest}
      />
    );
  }
  return (
    <PetriStateShell
      props={props}
      status={status}
      headingId={headingId}
      title={title}
      surface={surface}
      labels={labels}
      sectionRest={sectionRest}
    />
  );
}

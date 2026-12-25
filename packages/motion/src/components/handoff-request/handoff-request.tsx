"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildHandoffScopeKey,
  DEFAULT_HANDOFF_REQUEST_LABELS,
  formatHandoffDuration,
  isPromiseLike,
  omitHandoffRequestProps,
  resolveHandoffAnnouncement,
  resolveHandoffRequestData,
} from "./handoff-request.a-model.js";
import { HandoffRequestView } from "./handoff-request.c-rows.js";
import type {
  HandoffActionPhase,
  HandoffRequestData,
  HandoffRequestLabels,
  HandoffRequestProps,
} from "./handoff-request.types.js";
import {
  HANDOFF_REQUEST_CSS,
  hoqRootClass,
  hoqStateWrapClass,
} from "./handoff-request.variants.js";

interface HandoffClockState {
  scopeKey: string;
  isTaken: boolean;
  waitingDelta: number;
  takenSeconds: number;
}

const advanceHandoffClock = (
  prev: HandoffClockState,
  scopeKey: string,
  isTaken: boolean,
): HandoffClockState => {
  const same = prev.scopeKey === scopeKey;
  const waitingDelta = same ? prev.waitingDelta : 0;
  const takenSeconds = same ? prev.takenSeconds : 0;
  if (isTaken) {
    return {
      scopeKey,
      isTaken: true,
      waitingDelta,
      takenSeconds: same && prev.isTaken ? takenSeconds + 1 : 1,
    };
  }
  return { scopeKey, isTaken: false, waitingDelta: waitingDelta + 1, takenSeconds: 0 };
};

function useHandoffClock(active: boolean, isTaken: boolean, scopeKey: string, baseWait: number) {
  const [clock, setClock] = useState<HandoffClockState>({
    scopeKey,
    isTaken,
    waitingDelta: 0,
    takenSeconds: 0,
  });

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setClock((prev) => advanceHandoffClock(prev, scopeKey, isTaken));
    }, 1000);
    return () => window.clearInterval(id);
  }, [active, isTaken, scopeKey]);

  const resetTakenClock = useCallback(() => {
    setClock((prev) => ({ ...prev, scopeKey, isTaken: false, takenSeconds: 0 }));
  }, [scopeKey]);

  const same = clock.scopeKey === scopeKey;
  const waitingTotal = baseWait + (same ? clock.waitingDelta : 0);
  const takenTotal = same && clock.isTaken && isTaken ? clock.takenSeconds : 0;
  return { displayedSeconds: isTaken ? takenTotal : waitingTotal, resetTakenClock };
}

interface TransitionOptions {
  taken?: boolean;
  defaultTaken?: boolean;
  customer: string;
  labels: HandoffRequestLabels;
  onTakeOver?: () => void | Promise<void>;
  onHandBack?: () => void | Promise<void>;
  resetTakenClock: () => void;
}

function useHandoffTransition(opt: TransitionOptions) {
  const { taken, defaultTaken, customer, labels, onTakeOver, onHandBack, resetTakenClock } = opt;
  const [internalTaken, setInternalTaken] = useState(Boolean(defaultTaken));
  const [pendingPhase, setPendingPhase] = useState<"joining" | "leaving" | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const mountedRef = useRef(true);
  const isControlled = taken !== undefined;
  const isTaken = taken ?? internalTaken;
  const phase: HandoffActionPhase = pendingPhase ?? (isTaken ? "taken" : "waiting");

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const finish = useCallback(
    (nextTaken: boolean) => {
      resetTakenClock();
      if (!isControlled) setInternalTaken(nextTaken);
      setAnnouncement(resolveHandoffAnnouncement(nextTaken, false, customer, labels));
    },
    [customer, isControlled, labels, resetTakenClock],
  );

  const handleAction = useCallback(() => {
    if (pendingPhase !== null) return;
    const nextTaken = !isTaken;
    const result = nextTaken ? onTakeOver?.() : onHandBack?.();
    if (!isPromiseLike(result)) {
      finish(nextTaken);
      return;
    }
    setPendingPhase(nextTaken ? "joining" : "leaving");
    setAnnouncement(resolveHandoffAnnouncement(nextTaken, true, customer, labels));
    Promise.resolve(result).then(
      () => {
        if (!mountedRef.current) return;
        setPendingPhase(null);
        finish(nextTaken);
      },
      () => {
        if (mountedRef.current) setPendingPhase(null);
      },
    );
  }, [customer, finish, isTaken, labels, onHandBack, onTakeOver, pendingPhase]);

  return { isTaken, phase, announcement, handleAction };
}

function useHandoffModel<TSource>(props: HandoffRequestProps<TSource>) {
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const adapted = useAdaptedData<HandoffRequestData, TSource>(props);
  const resolved = resolveHandoffRequestData(props, adapted);
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<HandoffRequestLabels>(
    () => ({ ...DEFAULT_HANDOFF_REQUEST_LABELS, ...props.labels }),
    [props.labels],
  );
  const clockRef = useRef<() => void>(() => {});
  const resetTakenClock = useCallback(() => clockRef.current(), []);
  const transition = useHandoffTransition({
    taken: props.taken,
    defaultTaken: props.defaultTaken,
    customer: resolved?.customer ?? "",
    labels,
    onTakeOver: props.onTakeOver,
    onHandBack: props.onHandBack,
    resetTakenClock,
  });
  const clock = useHandoffClock(
    status === "success" && resolved !== undefined,
    transition.isTaken,
    buildHandoffScopeKey(resolved),
    resolved?.waitSeconds ?? 0,
  );
  useEffect(() => {
    clockRef.current = clock.resetTakenClock;
  }, [clock.resetTakenClock]);

  return { surface, reducedMotion, resolved, status, labels, transition, clock };
}

export function HandoffRequest<TSource = HandoffRequestData>(props: HandoffRequestProps<TSource>) {
  const m = useHandoffModel(props);
  return (
    <div
      data-slot="handoff-request"
      data-surface={m.surface}
      data-status={m.status}
      data-phase={m.transition.phase}
      data-taken={m.transition.isTaken ? "true" : "false"}
      aria-busy={m.status === "loading" || undefined}
      className={hoqRootClass(props.className)}
      {...omitHandoffRequestProps(props as HandoffRequestProps<unknown>)}
    >
      <style>{HANDOFF_REQUEST_CSS}</style>
      <DataState
        status={m.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={m.labels}
        skeletonRows={3}
        className={hoqStateWrapClass(m.surface)}
      >
        {m.resolved ? (
          <HandoffRequestView
            data={m.resolved}
            surface={m.surface}
            isTaken={m.transition.isTaken}
            phase={m.transition.phase}
            formattedTime={formatHandoffDuration(m.clock.displayedSeconds)}
            announcement={m.transition.announcement}
            labels={m.labels}
            reducedMotion={m.reducedMotion}
            onAction={m.transition.handleAction}
          />
        ) : null}
      </DataState>
    </div>
  );
}

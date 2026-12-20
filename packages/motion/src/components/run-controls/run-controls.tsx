"use client";

import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useId, useMemo, useState, type KeyboardEvent } from "react";
import { ComposerBox, QueueTray } from "./run-controls.composer.js";
import { ConversationStage } from "./run-controls.conversation.js";
import {
  DEFAULT_RUN_CONTROLS_LABELS,
  formatElapsed,
  liveStatusMessage,
} from "./run-controls.helpers.js";
import type {
  RunControlsLabels,
  RunControlsProps,
  RunMode,
  RunPermission,
} from "./run-controls.types.js";
import { rcFrame, rcRoot } from "./run-controls.variants.js";

function stripRunControlsProps(raw: RunControlsProps) {
  const {
    agent: _a,
    prompt: _p,
    answer: _an,
    status: _st,
    error: _er,
    steers: _sr,
    queue: _q,
    value: _vl,
    defaultValue: _dv,
    onValueChange: _ovc,
    disabled: _dis,
    mode: _m,
    defaultMode: _dm,
    onModeChange: _omc,
    permission: _pm,
    defaultPermission: _dp,
    onPermissionChange: _opc,
    context: _cx,
    took: _tk,
    placeholder: _pl,
    surface: _sf,
    formatElapsed: _fe,
    labels: _lb,
    onSend: _os,
    onSteer: _ost,
    onQueue: _oq,
    onUnqueue: _ouq,
    onStop: _osp,
    onResume: _ors,
    onRetry: _ort,
    onDismiss: _odm,
    onCopy: _ocp,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function useGlobalEscStop(
  running: boolean,
  menuOpen: boolean,
  onCloseMenu: () => void,
  onStop?: () => void,
) {
  useEffect(() => {
    if (!running) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menuOpen) return onCloseMenu();
      onStop?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [running, menuOpen, onCloseMenu, onStop]);
}

function useDraftControl(
  raw: Pick<RunControlsProps, "value" | "defaultValue" | "onValueChange" | "disabled">,
) {
  const [innerDraft, setInnerDraft] = useState(raw.defaultValue ?? "");
  const draft = raw.value ?? innerDraft;

  const setDraft = useCallback(
    (next: string) => {
      if (raw.value === undefined) setInnerDraft(next);
      raw.onValueChange?.(next);
    },
    [raw],
  );

  const submitWith = useCallback(
    (fn?: (text: string) => void) => {
      if (raw.disabled || !fn) return;
      const trimmed = draft.trim();
      if (!trimmed) return;
      fn(trimmed);
      setDraft("");
    },
    [draft, raw.disabled, setDraft],
  );

  return { draft, setDraft, submitWith };
}

function useControlsState(raw: RunControlsProps) {
  const [innerMode, setInnerMode] = useState<RunMode>(raw.defaultMode ?? "act");
  const [innerPerm, setInnerPerm] = useState<RunPermission>(raw.defaultPermission ?? "ask");
  const [menuOpen, setMenuOpen] = useState(false);
  const { draft, setDraft, submitWith } = useDraftControl(raw);
  const status = raw.status ?? "idle";

  const handleModeChange = useCallback(
    (next: RunMode) => {
      if (raw.mode === undefined) setInnerMode(next);
      if (next === "chat") setMenuOpen(false);
      raw.onModeChange?.(next);
    },
    [raw],
  );

  const handlePermChange = useCallback(
    (next: RunPermission) => {
      if (raw.permission === undefined) setInnerPerm(next);
      raw.onPermissionChange?.(next);
    },
    [raw],
  );

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useGlobalEscStop(status === "running", menuOpen, closeMenu, raw.onStop);

  return {
    mode: raw.mode ?? innerMode,
    permission: raw.permission ?? innerPerm,
    status,
    draft,
    menuOpen,
    setDraft,
    setMenuOpen,
    handleModeChange,
    handlePermChange,
    submitWith,
  };
}

function useTextareaHandler(st: ReturnType<typeof useControlsState>, raw: RunControlsProps) {
  return useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (st.menuOpen) return st.setMenuOpen(false);
        if (st.status === "running") raw.onStop?.();
        return;
      }
      if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
      e.preventDefault();
      if (st.status !== "running") return st.submitWith(raw.onSend);
      if (e.altKey) return st.submitWith(raw.onQueue);
      st.submitWith(raw.onSteer);
    },
    [st, raw],
  );
}

interface FrameProps {
  raw: RunControlsProps;
  st: ReturnType<typeof useControlsState>;
  labels: RunControlsLabels;
  hintId: string;
  reduced: boolean;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
}

function RunControlsFrame({ raw, st, labels, hintId, reduced, onKeyDown }: FrameProps) {
  return (
    <div data-slot="run-controls-frame" className={rcFrame}>
      <ConversationStage
        agent={raw.agent}
        prompt={raw.prompt}
        answer={raw.answer ?? ""}
        status={st.status}
        error={raw.error}
        steers={raw.steers}
        took={raw.took}
        reduced={reduced}
        formatElapsed={raw.formatElapsed ?? formatElapsed}
        labels={labels}
        onResume={raw.onResume}
        onRetry={raw.onRetry}
        onDismiss={raw.onDismiss}
        onCopy={raw.onCopy}
      />
      <QueueTray queue={raw.queue} reduced={reduced} labels={labels} onUnqueue={raw.onUnqueue} />
      <ComposerBox
        draft={st.draft}
        hintId={hintId}
        status={st.status}
        placeholder={raw.placeholder}
        disabled={Boolean(raw.disabled)}
        mode={st.mode}
        permission={st.permission}
        menuOpen={st.menuOpen}
        context={raw.context}
        reduced={reduced}
        labels={labels}
        onDraftChange={st.setDraft}
        onKeyDown={onKeyDown}
        onModeChange={st.handleModeChange}
        onPermissionChange={st.handlePermChange}
        onMenuOpenChange={st.setMenuOpen}
        onSend={raw.onSend ? () => st.submitWith(raw.onSend) : undefined}
        onStop={raw.onStop}
        onSteer={raw.onSteer ? () => st.submitWith(raw.onSteer) : undefined}
        onQueue={raw.onQueue ? () => st.submitWith(raw.onQueue) : undefined}
      />
    </div>
  );
}

export function RunControls(raw: RunControlsProps) {
  const reduced = Boolean(useReducedMotion());
  const hintId = useId();
  const labels = useMemo(() => ({ ...DEFAULT_RUN_CONTROLS_LABELS, ...raw.labels }), [raw.labels]);
  const st = useControlsState(raw);
  const onKeyDown = useTextareaHandler(st, raw);
  return (
    <div
      {...stripRunControlsProps(raw)}
      data-slot="run-controls"
      data-surface={raw.surface ?? "clean"}
      data-status={st.status}
      className={cn(rcRoot, raw.className)}
    >
      <RunControlsFrame
        raw={raw}
        st={st}
        labels={labels}
        hintId={hintId}
        reduced={reduced}
        onKeyDown={onKeyDown}
      />
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {liveStatusMessage(st.status, Boolean(raw.answer), raw.queue?.length ?? 0, labels)}
      </output>
    </div>
  );
}

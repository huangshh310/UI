"use client";

import { cn } from "@matt-ui/utils";
import {
  useCallback,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import { ComposerBox, QueueTray } from "./run-controls.composer.js";
import { ConversationStage } from "./run-controls.conversation.js";
import { liveStatusMessage } from "./run-controls.helpers.js";
import type { RunControlsProps, RunMode, RunPermission } from "./run-controls.types.js";
import { rcFrame, rcRoot } from "./run-controls.variants.js";

const DEFAULT_AGENT = { id: "agent", name: "智能助手" };

function subscribeMotion(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", listener);
  return () => mq.removeEventListener("change", listener);
}

function getMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function useReducedMotionPref() {
  return useSyncExternalStore(subscribeMotion, getMotionSnapshot, () => false);
}

function stripRunControlsProps(raw: RunControlsProps) {
  const {
    agent: _a,
    prompt: _p,
    answer: _an,
    status: _st,
    steers: _sr,
    queue: _q,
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
    onSend: _os,
    onSteer: _ost,
    onQueue: _oq,
    onUnqueue: _ouq,
    onStop: _osp,
    onResume: _ors,
    onRetry: _ort,
    onDismiss: _odm,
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

function useControlsState(raw: RunControlsProps) {
  const [innerMode, setInnerMode] = useState<RunMode>(raw.defaultMode ?? "act");
  const [innerPerm, setInnerPerm] = useState<RunPermission>(raw.defaultPermission ?? "ask");
  const [draft, setDraft] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const mode = raw.mode ?? innerMode;
  const permission = raw.permission ?? innerPerm;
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

  const submitWith = useCallback(
    (fn?: (text: string) => void) => {
      const trimmed = draft.trim();
      if (!trimmed) return;
      fn?.(trimmed);
      setDraft("");
    },
    [draft],
  );

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useGlobalEscStop(status === "running", menuOpen, closeMenu, raw.onStop);

  return {
    mode,
    permission,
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
  hintId: string;
  reduced: boolean;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
}

function RunControlsFrame({ raw, st, hintId, reduced, onKeyDown }: FrameProps) {
  return (
    <div className={rcFrame}>
      <ConversationStage
        agent={raw.agent ?? DEFAULT_AGENT}
        prompt={raw.prompt}
        answer={raw.answer ?? ""}
        status={st.status}
        steers={raw.steers}
        took={raw.took}
        reduced={reduced}
        onResume={raw.onResume}
        onRetry={raw.onRetry}
        onDismiss={raw.onDismiss}
      />
      <QueueTray queue={raw.queue} reduced={reduced} onUnqueue={raw.onUnqueue} />
      <ComposerBox
        draft={st.draft}
        hintId={hintId}
        status={st.status}
        placeholder={raw.placeholder}
        mode={st.mode}
        permission={st.permission}
        menuOpen={st.menuOpen}
        context={raw.context}
        reduced={reduced}
        onDraftChange={st.setDraft}
        onKeyDown={onKeyDown}
        onModeChange={st.handleModeChange}
        onPermissionChange={st.handlePermChange}
        onMenuOpenChange={st.setMenuOpen}
        onSend={() => st.submitWith(raw.onSend)}
        onStop={raw.onStop}
        onSteer={() => st.submitWith(raw.onSteer)}
        onQueue={() => st.submitWith(raw.onQueue)}
      />
    </div>
  );
}

export function RunControls(raw: RunControlsProps) {
  const reduced = useReducedMotionPref();
  const hintId = useId();
  const st = useControlsState(raw);
  const onKeyDown = useTextareaHandler(st, raw);
  return (
    <div
      {...stripRunControlsProps(raw)}
      data-slot="run-controls"
      data-surface={raw.surface ?? "clean"}
      className={cn(rcRoot, raw.className)}
    >
      <RunControlsFrame raw={raw} st={st} hintId={hintId} reduced={reduced} onKeyDown={onKeyDown} />
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {liveStatusMessage(st.status, Boolean(raw.answer), raw.queue?.length ?? 0)}
      </output>
    </div>
  );
}

"use client";

import { AgentSteering, type SteerNote, type SteerStep } from "@matt-ui/motion";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MIGRATION_PLAN, STEER_TIMELINE_MS, SYNTAX_NOTE, VIEW_NOTE } from "./data";

const initial = { steps: MIGRATION_PLAN, queue: [] as SteerNote[], event: 0 };
type Run = typeof initial;

function interrupt(run: Run, note: SteerNote) {
  const steps = run.steps.map((step): SteerStep =>
    step.status === "active"
      ? { ...step, notes: [...(step.notes ?? []), { ...note, picked: "now" }] }
      : step,
  );
  return { ...run, steps, queue: run.queue.filter((n) => n.id !== note.id) };
}

function advance(run: Run, now: number) {
  const index = run.steps.findIndex((step) => step.status === "active");
  const notes = run.queue.map((n): SteerNote => ({ ...n, picked: "next" }));
  const steps = run.steps.map((step, i): SteerStep => {
    if (i === index) return { ...step, status: "done", duration: now - Number(step.startedAt) };
    if (i !== index + 1) return step;
    const title = notes.some((n) => n.id === SYNTAX_NOTE.id)
      ? "为 PostgreSQL 16 编写迁移脚本 0042"
      : step.title;
    return { ...step, title, startedAt: now, status: "active", notes };
  });
  return { ...run, steps, queue: index === steps.length - 1 ? run.queue : [] };
}

function tick(run: Run, now: number, automatic: boolean) {
  const next = { ...run, event: run.event + 1 };
  switch (run.event) {
    case 0:
    case 2:
      return automatic ? { ...next, queue: [run.event === 0 ? SYNTAX_NOTE : VIEW_NOTE] } : next;
    case 3:
      return run.queue.includes(VIEW_NOTE) ? interrupt(next, VIEW_NOTE) : next;
    default:
      return advance(next, now);
  }
}

function useRun() {
  const [run, setRun] = useState(initial);
  const [start, setStart] = useState<number>();
  const [pause, setPause] = useState<number>();
  const root = useRef<HTMLDivElement>(null);
  const [automatic, setAutomatic] = useState(true);
  const manual = () => setAutomatic(false);
  const done = run.event === STEER_TIMELINE_MS.length;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      const now = Date.now();
      setStart(now);
      setRun((prev) => ({
        ...prev,
        steps: prev.steps.map((s) => (s.status === "active" ? { ...s, startedAt: now } : s)),
      }));
    });
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!start || pause || done) return;
    const timer = setTimeout(
      () => setRun((prev) => tick(prev, Date.now(), automatic)),
      start + STEER_TIMELINE_MS[run.event]! - Date.now(),
    );
    return () => clearTimeout(timer);
  }, [start, pause, done, run.event, automatic]);

  function resume() {
    if (!pause || !start) return;
    const delta = Date.now() - pause;
    setStart(start + delta);
    setRun((prev) => ({
      ...prev,
      steps: prev.steps.map((s) =>
        s.status === "active" ? { ...s, startedAt: Number(s.startedAt) + delta } : s,
      ),
    }));
    setPause(undefined);
  }
  return { root, run, start, done, pause, resume, setRun, manual, setPause };
}

function MigrationRun({ restart }: { restart: () => void }) {
  const { root, run, start, done, pause, resume, setRun, manual, setPause } = useRun();
  const [draft, setDraft] = useState("");
  return (
    <div ref={root} className="mx-auto w-full max-w-[460px]">
      <AgentSteering
        title="迁移用户表"
        data={{
          agent: "Opus 5.5",
          steps: run.steps,
          queue: run.queue,
          startedAt: start === undefined ? undefined : start - 126000,
          runState: done ? "done" : pause ? "paused" : "running",
        }}
        draft={draft}
        onDraftChange={(v) => {
          manual();
          setDraft(v);
        }}
        onPause={() => {
          manual();
          setPause(Date.now());
        }}
        onResume={resume}
        onQueue={(text) => {
          const note = { id: crypto.randomUUID(), text };
          setRun((prev) => ({ ...prev, queue: [...prev.queue, note] }));
        }}
        onRemove={(id) => {
          manual();
          setRun((prev) => ({ ...prev, queue: prev.queue.filter((n) => n.id !== id) }));
        }}
        onInterrupt={(text, id) => {
          manual();
          const note = { id: id ?? crypto.randomUUID(), text };
          setRun((prev) => interrupt(prev, note));
        }}
      />
      {done && <RestartRun restart={restart} />}
    </div>
  );
}

function RestartRun({ restart }: { restart: () => void }) {
  return (
    <div className="mt-3 flex justify-center">
      <button
        type="button"
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-card px-3 py-1.5 text-xs text-muted-foreground shadow-xs ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={restart}
      >
        <RotateCcw aria-hidden size={12} />
        重新播放
      </button>
    </div>
  );
}

export default function AgentSteeringBasic() {
  const [version, setVersion] = useState(0);
  return <MigrationRun key={version} restart={() => setVersion((v) => v + 1)} />;
}

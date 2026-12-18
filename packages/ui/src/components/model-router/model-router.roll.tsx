"use client";

import { useEffect, useState } from "react";

interface RollState {
  current: string;
  previous: string | null;
  seq: number;
}

export function RollingValue({ value, className }: { value: string; className?: string }) {
  const [state, setState] = useState<RollState>({ current: value, previous: null, seq: 0 });

  if (state.current !== value) {
    setState({ current: value, previous: state.current, seq: state.seq + 1 });
  }

  useEffect(() => {
    if (state.previous === null) return;
    const timer = window.setTimeout(() => {
      setState((prev) => (prev.seq === state.seq ? { ...prev, previous: null } : prev));
    }, 480);
    return () => window.clearTimeout(timer);
  }, [state.previous, state.seq]);

  return (
    <span data-slot="model-router-roll" className={className}>
      {state.previous !== null && (
        <span key={`out-${state.seq}`} data-out="" aria-hidden="true">
          {state.previous}
        </span>
      )}
      <span key={`in-${state.seq}`} data-in={state.seq > 0 ? "" : undefined}>
        {state.current}
      </span>
    </span>
  );
}

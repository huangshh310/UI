"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HandoffRelayProps, RelayEndStatus } from "./handoff-relay.types.js";

export interface RelayClockState {
  currentTime: number;
  controlled: boolean;
  playing: boolean;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  jumpTo: (ms: number) => void;
}

export function useRelayProgressEffects(
  currentTime: number,
  totalDurationMs: number,
  activeAgentId: string | undefined,
  endStatus: RelayEndStatus | undefined,
  onHandoff?: (from: string, to: string) => void,
  onFinish?: (status?: RelayEndStatus) => void,
) {
  const prevAgentRef = useRef<string | undefined>(activeAgentId);
  const finishedRef = useRef<boolean>(currentTime >= totalDurationMs && totalDurationMs > 0);
  const [announce, setAnnounce] = useState("");

  useEffect(() => {
    const prev = prevAgentRef.current;
    if (prev && activeAgentId && prev !== activeAgentId) {
      onHandoff?.(prev, activeAgentId);
      setAnnounce(`任务已交接至 ${activeAgentId}`);
    }
    prevAgentRef.current = activeAgentId;
  }, [activeAgentId, onHandoff]);

  useEffect(() => {
    const isDone = totalDurationMs > 0 && currentTime >= totalDurationMs;
    if (isDone && !finishedRef.current) {
      finishedRef.current = true;
      onFinish?.(endStatus);
      setAnnounce(`接力运行${endStatus === "failed" ? "已失败" : "已完成"}`);
    } else if (!isDone) {
      finishedRef.current = false;
    }
  }, [currentTime, endStatus, onFinish, totalDurationMs]);

  return announce;
}

function usePlaybackLoop(
  active: boolean,
  speed: number,
  totalDurationMs: number,
  setTime: React.Dispatch<React.SetStateAction<number>>,
  stop: () => void,
) {
  useEffect(() => {
    if (!active || totalDurationMs <= 0) return;
    let last = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const delta = (now - last) * speed;
      last = now;
      setTime((prev) => {
        const next = prev + delta;
        if (next >= totalDurationMs) {
          stop();
          return totalDurationMs;
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [active, setTime, speed, stop, totalDurationMs]);
}

export function useRelayClock(props: HandoffRelayProps, totalDurationMs: number): RelayClockState {
  const controlled = props.time !== undefined;
  const speed = Math.max(0.1, props.speed ?? 1);
  const [internalTime, setInternalTime] = useState<number>(() => props.initialTime ?? 0);
  const [playing, setPlaying] = useState<boolean>(
    () => !controlled && (props.autoPlay ?? true) && (props.initialTime ?? 0) < totalDurationMs,
  );

  const pause = useCallback(() => setPlaying(false), []);
  usePlaybackLoop(!controlled && playing, speed, totalDurationMs, setInternalTime, pause);

  const resume = useCallback(() => {
    if (totalDurationMs <= 0) return;
    setInternalTime((prev) => (prev >= totalDurationMs ? 0 : prev));
    setPlaying(true);
  }, [totalDurationMs]);

  const restart = useCallback(() => {
    setInternalTime(0);
    setPlaying(totalDurationMs > 0);
  }, [totalDurationMs]);

  const jumpTo = useCallback((ms: number) => {
    setPlaying(false);
    setInternalTime(Math.max(0, ms));
  }, []);

  return {
    currentTime: controlled ? (props.time ?? 0) : internalTime,
    controlled,
    playing: !controlled && playing,
    pause,
    resume,
    restart,
    jumpTo,
  };
}

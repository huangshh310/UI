"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  HandoffRelayBaseProps,
  HandoffRelayLabels,
  RelayEndStatus,
} from "./handoff-relay.types.js";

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
  labels: Pick<HandoffRelayLabels, "announceHandoff" | "announceFinish">,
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
      setAnnounce(labels.announceHandoff(activeAgentId));
    }
    prevAgentRef.current = activeAgentId;
  }, [activeAgentId, labels, onHandoff]);

  useEffect(() => {
    const isDone = totalDurationMs > 0 && currentTime >= totalDurationMs;
    if (isDone && !finishedRef.current) {
      finishedRef.current = true;
      onFinish?.(endStatus);
      setAnnounce(labels.announceFinish(endStatus));
    } else if (!isDone) {
      finishedRef.current = false;
    }
  }, [currentTime, endStatus, labels, onFinish, totalDurationMs]);

  return announce;
}

const TICK_INTERVAL_MS = 100;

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
    // 以 100ms 步长驱动时钟，与 0.1s 展示精度对齐，避免逐帧 setState
    const timerId = window.setInterval(() => {
      const now = performance.now();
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
    }, TICK_INTERVAL_MS);

    return () => window.clearInterval(timerId);
  }, [active, setTime, speed, stop, totalDurationMs]);
}

type RelayClockProps = Pick<
  HandoffRelayBaseProps,
  "time" | "defaultTime" | "onTimeChange" | "autoPlay" | "speed"
>;

export function useRelayClock(
  props: RelayClockProps,
  totalDurationMs: number,
  enabled: boolean,
): RelayClockState {
  const { time, defaultTime, onTimeChange, autoPlay, speed: rawSpeed } = props;
  const controlled = time !== undefined;
  const [internalTime, setInternalTime] = useState<number>(() => defaultTime ?? 0);
  const [playing, setPlaying] = useState<boolean>(
    () => !controlled && (autoPlay ?? true) && (defaultTime ?? 0) < totalDurationMs,
  );
  const pause = useCallback(() => setPlaying(false), []);
  usePlaybackLoop(
    enabled && !controlled && playing,
    Math.max(0.1, rawSpeed ?? 1),
    totalDurationMs,
    setInternalTime,
    pause,
  );
  const resume = useCallback(() => {
    if (totalDurationMs <= 0) return;
    setInternalTime((prev) => (prev >= totalDurationMs ? 0 : prev));
    setPlaying(true);
  }, [totalDurationMs]);
  const restart = useCallback(() => {
    setInternalTime(0);
    onTimeChange?.(0);
    setPlaying(totalDurationMs > 0);
  }, [onTimeChange, totalDurationMs]);
  const jumpTo = useCallback(
    (ms: number) => {
      const clamped = Math.max(0, ms);
      setPlaying(false);
      setInternalTime(clamped);
      onTimeChange?.(clamped);
    },
    [onTimeChange],
  );
  return {
    currentTime: controlled ? (time ?? 0) : internalTime,
    controlled,
    playing: enabled && !controlled && playing,
    pause,
    resume,
    restart,
    jumpTo,
  };
}

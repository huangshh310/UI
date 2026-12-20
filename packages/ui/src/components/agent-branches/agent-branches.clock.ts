import { useEffect, useRef, useState } from "react";

interface ClockOptions {
  length: number;
  initial: number;
  speed: number;
  time?: number;
  onTimeChange?: (seconds: number) => void;
  playing?: boolean;
  defaultPlaying: boolean;
  onPlayingChange?: (playing: boolean) => void;
}

const useVisible = () => {
  const [visible, setVisible] = useState(true);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!track.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(Boolean(entry?.isIntersecting)),
    );
    observer.observe(track.current);
    return () => observer.disconnect();
  }, []);
  return { track, visible };
};

const usePlayingState = (
  controlled: boolean | undefined,
  defaultPlaying: boolean,
  onPlayingChange: ((playing: boolean) => void) | undefined,
) => {
  const [innerPlaying, setInnerPlaying] = useState(false);
  useEffect(() => {
    if (controlled !== undefined) return;
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const sync = () => setInnerPlaying(defaultPlaying && !media?.matches);
    sync();
    media?.addEventListener("change", sync);
    return () => media?.removeEventListener("change", sync);
  }, [controlled, defaultPlaying]);

  const isPlaying = controlled !== undefined ? controlled : innerPlaying;
  const toggle = () => {
    const next = !isPlaying;
    if (controlled === undefined) setInnerPlaying(next);
    onPlayingChange?.(next);
  };
  return { isPlaying, toggle };
};

export const useBranchClock = ({
  length,
  initial,
  speed,
  time: controlledTime,
  onTimeChange,
  playing: controlledPlaying,
  defaultPlaying,
  onPlayingChange,
}: ClockOptions) => {
  const [innerTime, setInnerTime] = useState(initial);
  const currentTime = Math.min(length, Math.max(0, controlledTime ?? innerTime));
  const { track, visible } = useVisible();
  const { isPlaying, toggle } = usePlayingState(controlledPlaying, defaultPlaying, onPlayingChange);
  const timeRef = useRef(currentTime);
  const reportRef = useRef(onTimeChange);

  useEffect(() => {
    timeRef.current = currentTime;
  }, [currentTime]);

  useEffect(() => {
    reportRef.current = onTimeChange;
  }, [onTimeChange]);

  useEffect(() => {
    if (!isPlaying || !visible) return;
    let last = performance.now();
    let frame: number;
    const tick = (stamp: number) => {
      const delta = (Math.max(0, Math.min(100, stamp - last)) * speed) / 1000;
      last = stamp;
      const prev = timeRef.current;
      const next = prev >= length ? 0 : Math.min(length, prev + delta);
      timeRef.current = next;
      if (controlledTime === undefined) setInnerTime(next);
      reportRef.current?.(next);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, visible, length, speed, controlledTime]);

  return { time: currentTime, playing: isPlaying, track, toggle };
};

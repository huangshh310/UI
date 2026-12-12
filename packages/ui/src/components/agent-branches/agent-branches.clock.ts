import { useEffect, useRef, useState } from "react";

export const useBranchClock = (
  length: number,
  initial: number,
  speed: number,
  autoPlay: boolean,
  onTime: ((seconds: number) => void) | undefined,
) => {
  const [time, setTime] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(true);
  const track = useRef<HTMLDivElement>(null);
  const report = useRef(onTime);
  useEffect(() => {
    report.current = onTime;
  }, [onTime]);
  useEffect(() => {
    report.current?.(time);
  }, [time]);
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(autoPlay && !media?.matches);
    sync();
    media?.addEventListener("change", sync);
    return () => media?.removeEventListener("change", sync);
  }, [autoPlay]);
  useEffect(() => {
    if (!track.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(Boolean(entry?.isIntersecting)),
    );
    observer.observe(track.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!playing || !visible) return;
    let last = performance.now();
    let frame: number;
    const tick = (stamp: number) => {
      const delta = (Math.max(0, Math.min(100, stamp - last)) * speed) / 1000;
      last = stamp;
      setTime((value) => (value >= length ? 0 : Math.min(length, value + delta)));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, visible, length, speed]);
  return { time, playing, track, toggle: () => setPlaying((value) => !value) };
};

import { useEffect, useRef, useState } from "react";

export function approvalClock(seconds: number) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
export function useApprovalExpiry(
  expiresIn: number | undefined,
  paused: boolean,
  onTimeout: () => void,
) {
  const [left, setLeft] = useState(expiresIn ?? 0);
  const fired = useRef(false);
  const stopped = left <= 0;
  useEffect(() => {
    if (expiresIn === undefined || paused || stopped) return;
    const timer = setInterval(() => setLeft((value) => Math.max(0, value - 0.1)), 100);
    return () => clearInterval(timer);
  }, [expiresIn, paused, stopped]);
  useEffect(() => {
    if (expiresIn === undefined || !stopped || fired.current) return;
    fired.current = true;
    onTimeout();
  }, [expiresIn, stopped, onTimeout]);
  return expiresIn === undefined
    ? undefined
    : { left, urgent: left <= 10, clock: approvalClock(left) };
}
export type ApprovalCountdown = { left: number; urgent: boolean; clock: string };

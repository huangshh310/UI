"use client";

/** MessageActions 内部的可重置定时器：用于复制确认、旋转脉冲与投票弹跳等短时视觉反馈。 */
import { useCallback, useEffect, useRef } from "react";

export function useResettableTimer() {
  const ref = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = useCallback(() => {
    if (ref.current) clearTimeout(ref.current);
    ref.current = null;
  }, []);
  const schedule = useCallback(
    (fn: () => void, ms: number) => {
      clear();
      ref.current = setTimeout(fn, ms);
    },
    [clear],
  );
  useEffect(() => clear, [clear]);
  return { schedule, clear };
}

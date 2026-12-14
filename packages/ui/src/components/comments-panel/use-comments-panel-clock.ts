"use client";

/** 相对时间每 30 秒刷新一次。 */
import { useEffect, useState } from "react";

export const useCommentsPanelClock = () => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return now;
};

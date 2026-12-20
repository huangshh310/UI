"use client";

import { AgentMailroom } from "@matt-ui/motion";
import { useEffect, useMemo, useState } from "react";
import { mailroomDataAtTick } from "./data";

export default function AgentMailroomBasic() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (
      typeof matchMedia === "function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => setTick((value) => value + 1), 2200);
    return () => window.clearInterval(timer);
  }, []);

  const data = useMemo(() => mailroomDataAtTick(tick), [tick]);

  return (
    <div className="w-full max-w-[920px] rounded-3xl bg-muted/45 p-4 sm:p-6">
      <AgentMailroom title="智能体收发室" data={data} />
    </div>
  );
}

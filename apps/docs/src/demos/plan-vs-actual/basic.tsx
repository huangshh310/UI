"use client";

import { PlanVsActual } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import { snapshotPricingPage } from "./data";

export default function PlanVsActualBasic() {
  const [elapsed, setElapsed] = useState(114000);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!media.matches && !document.hidden) setElapsed((time) => (time + 500) % 212000);
    }, 100);
    return () => window.clearInterval(timer);
  }, []);
  const now = Math.min(elapsed, 198000);
  return (
    <PlanVsActual
      className="max-w-[756px]"
      data={snapshotPricingPage(now)}
      now={now}
      task="上线定价页"
    />
  );
}

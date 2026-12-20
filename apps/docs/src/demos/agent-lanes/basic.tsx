"use client";

import { AgentLanes } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { buildLaneSnapshot, LANE_MINUTE } from "./data";

export default function AgentLanesBasic() {
  const [now, setNow] = useState(0);
  const [decisions, setDecisions] = useState<Record<string, "approved" | "rejected">>({});

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!media.matches && !document.hidden) setNow((time) => time + 4000);
    }, 250);
    return () => window.clearInterval(timer);
  }, []);

  const cycle = Math.floor(now / (15 * LANE_MINUTE));
  const localNow = now % (15 * LANE_MINUTE);

  return (
    <AgentLanes
      key={cycle}
      data={buildLaneSnapshot(localNow, decisions)}
      now={localNow}
      onApprove={(task) => setDecisions((prev) => ({ ...prev, [task.id]: "approved" }))}
      onReject={(task) => setDecisions((prev) => ({ ...prev, [task.id]: "rejected" }))}
    />
  );
}

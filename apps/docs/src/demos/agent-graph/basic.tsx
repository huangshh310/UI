"use client";

import { AgentGraph } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { buildLiveGraphData } from "./data";

export default function AgentGraphBasic() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setTick((current) => current + 1), 550);
    return () => window.clearInterval(timer);
  }, []);
  return <AgentGraph data={buildLiveGraphData(tick)} now={tick * 550} />;
}

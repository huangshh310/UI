"use client";

import { AgentTree } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import { buildPricingTree } from "./data";

export default function AgentTreeBasicDemo() {
  const [startedAt] = useState(() => Date.now() - 32_000);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <AgentTree className="max-w-4xl" data={buildPricingTree(startedAt, tick)} title="代理树" />
  );
}

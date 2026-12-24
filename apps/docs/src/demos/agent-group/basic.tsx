"use client";

import { AgentGroup } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { AGENT_GROUP_FRAMES } from "./data";

export default function AgentGroupBasicDemo() {
  const [frameIndex, setFrameIndex] = useState(2);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % AGENT_GROUP_FRAMES.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  const current = AGENT_GROUP_FRAMES[frameIndex] ?? AGENT_GROUP_FRAMES[0]!;

  return (
    <div className="flex min-h-[340px] w-full items-center justify-center p-4">
      <AgentGroup data={current} defaultOpen />
    </div>
  );
}

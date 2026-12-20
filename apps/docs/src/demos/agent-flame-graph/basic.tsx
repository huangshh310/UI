"use client";

import { AgentFlameGraph } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { run, snapshot } from "./data";

export default function AgentFlameGraphBasic() {
  const [now, setNow] = useState(96000);
  const [retry, setRetry] = useState<"idle" | "running" | "done">("idle");
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    const sync = () => {
      window.clearInterval(timer);
      if (media.matches) {
        setNow(134000);
        return;
      }
      const start = Date.now();
      timer = window.setInterval(
        () => setNow(Math.min(134000, 92000 + ((Date.now() - start + 4000) % 48000))),
        250,
      );
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      clearInterval(timer);
      media.removeEventListener("change", sync);
    };
  }, []);
  useEffect(() => {
    if (retry !== "running") return;
    const timer = window.setTimeout(() => setRetry("done"), 1200);
    return () => window.clearTimeout(timer);
  }, [retry]);
  return (
    <AgentFlameGraph
      data={snapshot(run, now, retry)}
      title="发布 v2.4"
      onRetryNode={() => setRetry("running")}
      className="max-w-[756px]"
    />
  );
}

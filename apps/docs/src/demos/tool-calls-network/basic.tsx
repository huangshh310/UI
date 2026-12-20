"use client";

import { ToolCallsNetwork } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { RESEARCH_NETWORK } from "./data";

export default function ToolCallsNetworkBasic() {
  const [liveNow, setLiveNow] = useState(6400);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveNow((prev) => (prev >= 7800 ? 6100 : prev + 220));
    }, 550);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mx-auto grid w-full max-w-[46rem] gap-2">
      <ToolCallsNetwork
        data={RESEARCH_NETWORK}
        defaultOpenId="n4"
        live
        now={liveNow}
        onRetryCall={(call) => setMessage(`已重新发起 ${call.name}`)}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}

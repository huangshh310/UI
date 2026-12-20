"use client";

import { TokenFlow } from "@matt-ui/motion";
import { useEffect, useMemo, useState } from "react";
import { CONTEXT_FLOW_BASE_LINKS, CONTEXT_FLOW_DATA } from "./data";

export default function TokenFlowBasic() {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setScale((prev) => (prev >= 1.18 ? 0.94 : +(prev + 0.04).toFixed(2)));
    }, 1400);
    return () => window.clearInterval(timer);
  }, []);

  const data = useMemo(
    () => ({
      ...CONTEXT_FLOW_DATA,
      links: CONTEXT_FLOW_BASE_LINKS.map((l) => ({
        ...l,
        tokens: Math.round(l.tokens * scale),
        cost: Number(((l.cost ?? 0) * scale).toFixed(3)),
      })),
    }),
    [scale],
  );

  return (
    <div className="mx-auto w-full max-w-[46rem]">
      <TokenFlow data={data} defaultUnit="tokens" streaming title="上下文 Token 流向分析" />
    </div>
  );
}

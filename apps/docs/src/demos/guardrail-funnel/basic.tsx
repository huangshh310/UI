"use client";

import { GuardrailFunnel } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import { buildFunnelData, RANGE_SCALE, RANGES } from "./data";

export default function GuardrailFunnelBasic() {
  const [range, setRange] = useState("24h");
  const [tick, setTick] = useState(0);
  const [resolvedKeys, setResolvedKeys] = useState<ReadonlySet<string>>(() => new Set());

  useEffect(() => {
    if (range !== "24h") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => setTick((prev) => prev + 1), 3500);
    return () => window.clearInterval(timer);
  }, [range]);

  const data = buildFunnelData(RANGE_SCALE[range] ?? 1, range === "24h" ? tick : 0, resolvedKeys);

  return (
    <GuardrailFunnel
      title="安全护栏"
      agent="客服智能体"
      live={range === "24h"}
      ranges={RANGES}
      range={range}
      onRangeChange={setRange}
      defaultStage="tools"
      data={data}
      onAction={(stageId, exampleId) =>
        setResolvedKeys((prev) => new Set(prev).add(`${stageId}:${exampleId}`))
      }
    />
  );
}

"use client";

import { GuardrailFunnel } from "@matt-ui/ui";
import { useState } from "react";
import { CLASSIC_FUNNEL_DATA } from "./data";

export default function GuardrailFunnelClassic() {
  const [resolvedKeys, setResolvedKeys] = useState<ReadonlySet<string>>(() => new Set());

  const data = {
    stages: CLASSIC_FUNNEL_DATA.stages.map((stage) => ({
      ...stage,
      examples: stage.examples?.map((ex) => ({
        ...ex,
        resolved: resolvedKeys.has(`${stage.id}:${ex.id}`),
      })),
    })),
  };

  return (
    <GuardrailFunnel
      title="发布护栏"
      agent="研发智能体"
      surface="classic"
      defaultStage="shell"
      data={data}
      ranges={[
        { id: "24h", label: "24h" },
        { id: "7d", label: "7d" },
      ]}
      defaultRange="24h"
      onAction={(stageId, exampleId) =>
        setResolvedKeys((prev) => new Set(prev).add(`${stageId}:${exampleId}`))
      }
    />
  );
}

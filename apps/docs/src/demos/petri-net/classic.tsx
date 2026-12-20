"use client";

import { PetriNet } from "@matt-ui/ui";
import { useState } from "react";
import { APPROVAL_GATE_DATA } from "./data";

export default function PetriNetClassic() {
  const [lastFired, setLastFired] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-2">
      <PetriNet
        surface="classic"
        data={APPROVAL_GATE_DATA}
        onFire={setLastFired}
        onReset={() => setLastFired(null)}
      />
      {lastFired && (
        <p className="m-0 px-1 font-mono text-xs text-muted-foreground">已触发步骤：{lastFired}</p>
      )}
    </div>
  );
}

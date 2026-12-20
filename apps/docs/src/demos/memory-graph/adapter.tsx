"use client";

import { MemoryGraph } from "@matt-ui/ui";
import { useState } from "react";
import { MEMORY_SNAPSHOT_API_RESPONSE, toMemoryGraphData } from "./data";

export default function MemoryGraphAdapterDemo() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="mx-auto grid w-full max-w-[760px] gap-2">
      <MemoryGraph
        data={MEMORY_SNAPSHOT_API_RESPONSE}
        adapter={toMemoryGraphData}
        using={["pager"]}
        recalling={["escalation"]}
        selectedMemoryId={selectedId}
        onSelect={(memory) => setSelectedId(memory?.id ?? null)}
        labels={{
          agentTitle: (name) => `${name} · Memory & Tools`,
          memoryCount: (n) => `${n} memories`,
          toolCount: (n) => `${n} tools`,
          memoriesHeading: "Memories",
          toolsHeading: "Tools",
          usingTools: (names) => `Using ${names}`,
          recalling: "Recalling",
          using: "Active",
          close: "Close",
          memoryBadge: "Memory",
          relationSourceTool: "Source tool",
          relationFromTool: "From tool",
        }}
      />
      <output className="min-h-4 text-xs text-muted-foreground">
        {selectedId ? `Selected memory: ${selectedId}` : "Click any memory card to inspect"}
      </output>
    </div>
  );
}

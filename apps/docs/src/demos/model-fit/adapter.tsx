"use client";

import { ModelFit } from "@matt-ui/motion";
import { CLUSTER_NODE_PAYLOAD, toModelFitData } from "./data";

export default function ModelFitAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[540px]">
      <ModelFit
        data={CLUSTER_NODE_PAYLOAD}
        adapter={toModelFitData}
        defaultQuant="Q4"
        formatValue={(gb) => gb.toFixed(1)}
        labels={{
          title: "Local VRAM Fit",
          quantGroup: "Quantization",
          ofFree: (free) => ` / ${free} GB`,
          summary: (quant, fitCount, total) => `${fitCount} of ${total} fit at ${quant}`,
          available: (free) => `${free} GB free`,
          tiers: { fast: "Fast", well: "Good", tight: "Tight", no: "Out of memory" },
        }}
      />
    </div>
  );
}

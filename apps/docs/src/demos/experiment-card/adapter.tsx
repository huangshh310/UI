"use client";

import { ExperimentCard } from "@matt-ui/motion";
import { REMOTE_EXPERIMENT_PAYLOAD, toExperimentCardData } from "./data";

export default function ExperimentCardAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[340px]">
      <ExperimentCard
        data={REMOTE_EXPERIMENT_PAYLOAD}
        adapter={toExperimentCardData}
        defaultOpen
        trigger="click"
        action={{
          label: (variant) => `采纳方案 ${variant.key} →`,
          onClick: () => {},
        }}
      />
    </div>
  );
}

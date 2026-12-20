"use client";

import { ModelPull } from "@matt-ui/motion";
import { buildPullLayers, PULL_MODEL } from "./data";

export default function ModelPullClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[540px]">
      <ModelPull
        model={PULL_MODEL}
        layers={buildPullLayers("ready", 1)}
        phase="ready"
        onRun={() => {}}
        surface="classic"
      />
    </div>
  );
}

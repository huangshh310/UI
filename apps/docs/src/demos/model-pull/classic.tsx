"use client";

import { ModelPull } from "@matt-ui/motion";
import { buildPullData } from "./data";

export default function ModelPullClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[540px]">
      <ModelPull data={buildPullData("ready", 1, 1)} onRun={() => {}} surface="classic" />
    </div>
  );
}

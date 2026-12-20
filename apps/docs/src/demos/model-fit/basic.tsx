"use client";

import { ModelFit } from "@matt-ui/motion";
import { FIT_DATA } from "./data";

export default function ModelFitBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[540px]">
      <ModelFit data={FIT_DATA} defaultQuant="Q4" surface="clean" />
    </div>
  );
}

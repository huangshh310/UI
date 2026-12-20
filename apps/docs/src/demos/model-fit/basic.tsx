"use client";

import { ModelFit } from "@matt-ui/motion";
import { FIT_MACHINE, FIT_MODELS } from "./data";

export default function ModelFitBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[540px]">
      <ModelFit machine={FIT_MACHINE} models={FIT_MODELS} defaultQuant="q4" surface="clean" />
    </div>
  );
}

"use client";

import { ModelFit } from "@matt-ui/motion";
import { FIT_MACHINE, FIT_MODELS } from "./data";

export default function ModelFitClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <ModelFit machine={FIT_MACHINE} models={FIT_MODELS} defaultQuant="q5" surface="classic" />
    </div>
  );
}

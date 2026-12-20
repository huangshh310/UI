"use client";

import { ModelFit } from "@matt-ui/motion";
import { FIT_DATA } from "./data";

export default function ModelFitClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <ModelFit data={FIT_DATA} defaultQuant="Q5" surface="classic" />
    </div>
  );
}

"use client";

import { ModelCascade } from "@matt-ui/motion";
import { MODEL_CASCADE_SAMPLE_DATA } from "./data";

export default function ModelCascadeClassicDemo() {
  return (
    <div className="flex w-full items-center justify-center p-2">
      <ModelCascade data={MODEL_CASCADE_SAMPLE_DATA} surface="classic" />
    </div>
  );
}

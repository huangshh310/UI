"use client";

import { ConfidenceGate } from "@matt-ui/motion";
import { CONFIDENCE_GATE_SAMPLE_DATA } from "./data";

export default function ConfidenceGateClassicDemo() {
  return (
    <div className="flex w-full items-center justify-center p-2">
      <ConfidenceGate
        data={CONFIDENCE_GATE_SAMPLE_DATA}
        surface="classic"
        defaultThreshold={0.85}
      />
    </div>
  );
}

"use client";

import { ContextRelay } from "@matt-ui/motion";
import { CONTEXT_RELAY_SAMPLE_DATA } from "./data";

export default function ContextRelayClassicDemo() {
  return (
    <div className="flex w-full items-center justify-center p-2">
      <ContextRelay data={CONTEXT_RELAY_SAMPLE_DATA} surface="classic" />
    </div>
  );
}

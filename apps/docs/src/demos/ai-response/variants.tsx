"use client";

import { AiResponse } from "@matt-ui/motion";
import { GHOST_RESPONSE } from "./data";

export default function AiResponseVariantsDemo() {
  return (
    <div className="w-full max-w-2xl">
      <AiResponse
        variant="ghost"
        model="o4 Reasoning"
        modelBadge="深度思考"
        timestamp="2.1s"
        data={GHOST_RESPONSE}
        defaultSourcesOpen
      />
    </div>
  );
}

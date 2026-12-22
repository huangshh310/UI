"use client";

import { MemoryGraph } from "@matt-ui/ui";
import { useState } from "react";
import { DEMO_NOW, LEARNING_AGENT, LEARNING_STEPS, LEARNING_TOOLS } from "./data";

const date = new Intl.DateTimeFormat("zh-CN", {
  month: "long",
  day: "numeric",
  timeZone: "Asia/Shanghai",
});

export default function MemoryGraphLearning() {
  const [index, setIndex] = useState(0);
  const { label, memories, using, recalling } = LEARNING_STEPS[index]!;

  return (
    <div className="mx-auto w-full min-w-0 max-w-[760px]">
      <MemoryGraph
        title="本周发布计划"
        data={{ agent: LEARNING_AGENT, memories, tools: LEARNING_TOOLS }}
        using={using}
        recalling={recalling}
        now={DEMO_NOW}
        formatDate={date.format}
      />
      <div className="mt-2 flex justify-end">
        <button
          type="button"
          className="min-h-8 cursor-pointer rounded-lg bg-foreground px-3 text-xs text-card hover:bg-foreground/90 active:bg-foreground/80 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11"
          onClick={() => setIndex((current) => (current + 1) % LEARNING_STEPS.length)}
        >
          {label}
        </button>
      </div>
    </div>
  );
}

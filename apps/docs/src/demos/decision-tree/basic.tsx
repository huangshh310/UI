"use client";

import { DecisionTree } from "@matt-ui/motion";
import { useState } from "react";
import { DEMO_DECISIONS } from "./data";

export default function DecisionTreeBasic() {
  const [run, reset] = useState(0);
  const [count, set] = useState(0);
  return (
    <div className="grid w-full min-w-0 gap-2 max-sm:-mx-7 max-sm:w-[calc(100%+3.5rem)] max-sm:shrink-0">
      <DecisionTree
        key={run}
        data={DEMO_DECISIONS}
        onChoose={(d, choice) => {
          set((n) => n + 1);
          if ("other" in choice) return `${d.agent}已收到你的自定义指令。`;
        }}
      />
      {count === DEMO_DECISIONS.length && (
        <button
          type="button"
          className="justify-self-center rounded-md px-2 py-1 text-xs ring-1 ring-border"
          onClick={() => {
            reset(run + 1);
            set(0);
          }}
        >
          重新开始演示
        </button>
      )}
    </div>
  );
}

"use client";

import { AgentCircuit } from "@matt-ui/motion";
import { Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import { CLEAN_REFUND_CIRCUIT, FAILED_REFUND_CIRCUIT, RECOVERED_REFUND_CIRCUIT } from "./data";

type DemoScenario = "stopped" | "retrying" | "clean";

const BTN_CLASS =
  "inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-[active=true]:bg-accent data-[active=true]:text-foreground";

function ScenarioControls({
  scenario,
  onSelect,
}: {
  scenario: DemoScenario;
  onSelect: (next: DemoScenario) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        data-active={scenario === "stopped"}
        className={BTN_CLASS}
        onClick={() => onSelect("stopped")}
      >
        超时中止态
      </button>
      <button
        type="button"
        data-active={scenario === "retrying"}
        className={BTN_CLASS}
        onClick={() => onSelect("retrying")}
      >
        <RotateCcw className="size-3" aria-hidden="true" />
        <span>断点续跑</span>
      </button>
      <button
        type="button"
        data-active={scenario === "clean"}
        className={BTN_CLASS}
        onClick={() => onSelect("clean")}
      >
        <Play className="size-3" aria-hidden="true" />
        <span>7 步直通回放</span>
      </button>
    </div>
  );
}

export default function AgentCircuitBasicDemo() {
  const [scenario, setScenario] = useState<DemoScenario>("stopped");
  const [runSeed, setRunSeed] = useState(0);

  const selectScenario = (next: DemoScenario) => {
    setScenario(next);
    setRunSeed((n) => n + 1);
  };

  const data =
    scenario === "stopped"
      ? FAILED_REFUND_CIRCUIT
      : scenario === "retrying"
        ? RECOVERED_REFUND_CIRCUIT
        : CLEAN_REFUND_CIRCUIT;

  return (
    <div className="flex w-full flex-col items-center gap-3 py-2">
      <AgentCircuit
        key={`${scenario}-${runSeed}`}
        data={data}
        from={scenario === "retrying" ? 7 : 0}
        at={scenario === "stopped" ? Number.POSITIVE_INFINITY : undefined}
        labels={{ retryRun: "重试退款" }}
        onRetry={() => selectScenario("retrying")}
      />
      <ScenarioControls scenario={scenario} onSelect={selectScenario} />
    </div>
  );
}

"use client";

import { EvalsScreen, type EvalsScreenData } from "@matt-ui/screens";
import { RAW_EVAL_SUITE_PAYLOAD, type RawEvalSuitePayload } from "./data";

const adaptEvalSuite = (raw: RawEvalSuitePayload): EvalsScreenData => ({
  title: raw.suite,
  versions: raw.history.map((item) => ({
    id: item.ver,
    label: item.ver,
    passRate: item.score,
    deltaPercent: item.delta,
    passedCount: item.pass,
    failedCount: item.fail,
    pendingCount: 0,
  })),
  diffChanges: raw.patches.map((patch) => ({
    id: patch.id,
    title: patch.heading,
    lines: [
      { id: `${patch.id}-rem`, type: "removed", oldLineNumber: 8, content: patch.removed },
      { id: `${patch.id}-add`, type: "added", newLineNumber: 8, content: patch.added },
    ],
  })),
  cases: raw.samples.map((sample) => ({
    id: sample.id,
    name: sample.title,
    inputSummary: sample.prompt,
    expectedOutput: sample.target,
    actualOutput: sample.output,
    status: sample.state,
  })),
});

export default function EvalsScreenAdapterDemo() {
  return (
    <EvalsScreen
      data={RAW_EVAL_SUITE_PAYLOAD}
      adapter={adaptEvalSuite}
      labels={{ rerunAllAction: "全量回归评测" }}
    />
  );
}

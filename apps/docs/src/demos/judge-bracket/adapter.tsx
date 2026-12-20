"use client";

import { JudgeBracket } from "@matt-ui/ui";
import { EVAL_RUN_RESPONSE, toJudgeBracket } from "./data";

export default function JudgeBracketAdapterDemo() {
  return (
    <div className="mx-auto w-full min-w-0 max-w-[680px]">
      <JudgeBracket
        title="Model eval"
        task="Prevent duplicate charges"
        judge="Reviewer"
        data={EVAL_RUN_RESPONSE}
        adapter={toJudgeBracket}
        formatScore={(score) => `${score.toFixed(1)} pts`}
        labels={{
          stage: (size) => (size === 2 ? "Final" : size === 4 ? "Semifinal" : `Round of ${size}`),
          match: (stage, index) => `${stage} ${index + 1}`,
          judgingBadge: "Judging",
          progress: (stage, completed, total) => `${stage} · ${completed}/${total}`,
          board: (count, judge) => `${count} candidates${judge ? `, judged by ${judge}` : ""}`,
          detail: "Match detail",
          pending: "TBD",
          waitingPrevious: "Waiting for the previous round.",
          won: "Winner",
          judgingBy: (judge) => `${judge ?? "Judge"} is reviewing…`,
          notJudged: "Not judged yet",
          judged: (judge) => (judge ? `Judged by ${judge}` : "Judged"),
        }}
      />
    </div>
  );
}

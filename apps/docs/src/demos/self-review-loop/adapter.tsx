"use client";

import { SelfReviewLoop } from "@matt-ui/motion";
import { CRITIC_RUN_RESPONSE, toReviewRounds } from "./data";

export default function SelfReviewLoopAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[38rem]">
      <SelfReviewLoop
        title="Self-review"
        task={CRITIC_RUN_RESPONSE.run}
        threshold={8.5}
        maxRounds={4}
        data={CRITIC_RUN_RESPONSE}
        adapter={toReviewRounds}
        formatValue={(value) => value.toFixed(1)}
        labels={{
          writer: "Writer",
          critic: "Critic",
          roundList: "Rounds",
          statusPassed: (round) => `Passed in round ${round}`,
          statusDone: (rounds) => `${rounds} rounds done`,
          passed: "Passed",
          threshold: (value) => `Target ${value}`,
        }}
      />
    </div>
  );
}

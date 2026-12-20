"use client";

import { ModelPull } from "@matt-ui/motion";
import { DAEMON_PULL_JOB, toModelPullData } from "./data";

export default function ModelPullAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[540px]">
      <ModelPull
        data={DAEMON_PULL_JOB}
        adapter={toModelPullData}
        labels={{
          badgePulling: (pct) => `Pulling ${pct}%`,
          etaRemaining: (eta) => `ETA ${eta}`,
          phasePulling: "Pull",
          phaseVerifying: "Verify",
          phaseLoading: "Load",
          phaseReady: "Ready",
        }}
      />
    </div>
  );
}

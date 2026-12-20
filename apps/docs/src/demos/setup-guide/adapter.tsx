"use client";

import { SetupGuide } from "@matt-ui/motion";
import { ONBOARDING_RESPONSE, toSetupGroups } from "./data";

export default function SetupGuideAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[320px]">
      <SetupGuide
        title="Getting started"
        data={ONBOARDING_RESPONSE}
        adapter={toSetupGroups}
        labels={{
          edit: "Edit",
          expand: "Expand guide",
          collapse: "Collapse guide",
          close: "Dismiss guide",
          progress: "Setup progress",
          count: (completed, total) => `${completed} of ${total}`,
        }}
      />
    </div>
  );
}

"use client";

import { AutonomyDial } from "@matt-ui/motion";
import { OPS_ACTIONS } from "./data";

export default function AutonomyDialDetails() {
  return (
    <div className="flex w-full justify-center py-2">
      <AutonomyDial
        title="运维助手"
        subtitle="部署前按影响范围分层授权"
        data={OPS_ACTIONS}
        defaultLevel={1}
        defaultPinned={["migrate"]}
      />
    </div>
  );
}

"use client";

import { InlineDiff } from "@matt-ui/ui";
import { MAINTENANCE_CHANGES } from "./data";

const InlineDiffSegments = () => (
  <InlineDiff
    className="max-w-[520px]"
    surface="classic"
    label="维护通知 · 明确影响范围"
    changes={MAINTENANCE_CHANGES}
  />
);

export default InlineDiffSegments;

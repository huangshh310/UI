"use client";

import { PlanVsActual } from "@matt-ui/ui";
import { RELEASE_NOTES_STEPS } from "./data";

export default function PlanVsActualClassic() {
  return (
    <PlanVsActual
      className="max-w-[756px]"
      surface="classic"
      task="发布说明"
      data={RELEASE_NOTES_STEPS}
      now={98000}
    />
  );
}

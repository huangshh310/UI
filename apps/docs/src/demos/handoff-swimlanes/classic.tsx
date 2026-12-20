"use client";

import { HandoffSwimlanes } from "@matt-ui/ui";
import { CLASSIC_SWIMLANES_DATA } from "./data";

export default function HandoffSwimlanesClassic() {
  return (
    <HandoffSwimlanes title="生产超时故障自愈" surface="classic" data={CLASSIC_SWIMLANES_DATA} />
  );
}

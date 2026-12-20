"use client";

import { TokenFlow } from "@matt-ui/motion";
import { CLASSIC_FLOW_DATA } from "./data";

export default function TokenFlowClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <TokenFlow
        data={CLASSIC_FLOW_DATA}
        defaultUnit="cost"
        surface="classic"
        title="费用流向托盘视图"
      />
    </div>
  );
}

"use client";

import { TaintFlow } from "@matt-ui/motion";
import { SANDBOX_FLOW } from "./data";

export default function TaintFlowClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <TaintFlow
        data={SANDBOX_FLOW}
        defaultSelectedId="c2"
        surface="classic"
        title="实时污点拦截泳道"
      />
    </div>
  );
}

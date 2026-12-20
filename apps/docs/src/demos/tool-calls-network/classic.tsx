"use client";

import { ToolCallsNetwork } from "@matt-ui/motion";
import { ONCALL_NETWORK } from "./data";

export default function ToolCallsNetworkClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <ToolCallsNetwork data={ONCALL_NETWORK} live surface="classic" title="Classic 网络检查器" />
    </div>
  );
}

"use client";

import { ToolCallCard, ToolCallGroup } from "@matt-ui/motion";
import { BILLING_CALL, SLACK_CALL } from "./data";

export default function ToolCallCardClassic() {
  return (
    <div className="mx-auto w-full max-w-[36rem]">
      <ToolCallGroup defaultOpen labels={{ title: () => "Classic 工具调用分组" }} surface="classic">
        <ToolCallCard data={BILLING_CALL} defaultOpen surface="classic" />
        <ToolCallCard data={SLACK_CALL} surface="classic" />
      </ToolCallGroup>
    </div>
  );
}

"use client";

import { PromptHistory } from "@matt-ui/ui";
import { useState } from "react";
import { CLASSIC_TURNS } from "./data";

export default function PromptHistoryClassicDemo() {
  const [head, setHead] = useState("c3");
  return (
    <div className="mx-auto w-full max-w-[600px]">
      <PromptHistory
        surface="classic"
        chat="结账测试重构"
        agent={{ id: "coder-agent", name: "Coder" }}
        data={{ turns: CLASSIC_TURNS, head }}
        onOpen={(leaf) => setHead(leaf.id)}
      />
    </div>
  );
}

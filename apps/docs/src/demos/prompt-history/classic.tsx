"use client";

import { PromptHistory, type PromptTurn } from "@matt-ui/ui";
import { useState } from "react";

const CLASSIC_TURNS: PromptTurn[] = [
  {
    id: "c1",
    prompt: "初始化结账服务集成测试脚手架",
    status: "done",
    files: ["checkout.spec.ts", "fixtures/"],
    cost: 0.04,
  },
  {
    id: "c2",
    parent: "c1",
    prompt: "使用固定等待时间重试失败用例",
    status: "stopped",
    files: ["checkout.spec.ts"],
    cost: 0.02,
  },
  {
    id: "c3",
    parent: "c1",
    prompt: "注入确定性支付接口桩并校验幂等性",
    status: "writing",
    files: ["payment-stub.ts", "checkout.spec.ts"],
    cost: 0.03,
  },
];

export function PromptHistoryClassicDemo() {
  const [head, setHead] = useState("c3");
  return (
    <div className="mx-auto w-full max-w-[600px]">
      <PromptHistory
        surface="classic"
        chat="结账测试重构"
        agent={{ id: "coder-agent", name: "Coder" }}
        turns={CLASSIC_TURNS}
        head={head}
        onOpen={(leaf) => setHead(leaf.id)}
      />
    </div>
  );
}

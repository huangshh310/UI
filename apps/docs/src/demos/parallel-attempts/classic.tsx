"use client";

import { ParallelAttempts } from "@matt-ui/ui";
import { CLASSIC_ATTEMPTS } from "./data";

export default function ParallelAttemptsClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[660px]">
      <ParallelAttempts
        surface="classic"
        title="Best of 3"
        task="优化订单锁并发重试逻辑"
        data={CLASSIC_ATTEMPTS}
      />
    </div>
  );
}

"use client";

import { AiTestResults, type AiTestFilter } from "@matt-ui/ui";
import { useState } from "react";
import { TEST_REPORT } from "./data";

export default function AiTestResultsBasicDemo() {
  const [filter, setFilter] = useState<AiTestFilter>("all");

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-[20px] rounded-br-[6px] bg-secondary/85 px-4 py-2.5 text-[13.5px] text-foreground">
          跑一下测试套件，把失败的地方修好。
        </div>
      </div>

      <p className="m-0 text-[14px] leading-relaxed text-foreground/90">
        已完成全量回归运行，有 2 个用例存在断言偏差，已展开差异便于直接定位。
      </p>

      <AiTestResults
        data={TEST_REPORT}
        filter={filter}
        onFilterChange={setFilter}
        onCopy={() => {}}
      />
    </div>
  );
}

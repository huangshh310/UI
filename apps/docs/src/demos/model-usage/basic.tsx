"use client";

import { ModelUsage } from "@matt-ui/motion";
import { useState } from "react";
import { MODEL_USAGE_DATA, USAGE_KINDS } from "./data";

export default function ModelUsageBasicDemo() {
  const [selected, setSelected] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[560px] gap-2">
      <ModelUsage
        title="模型用量分布"
        data={MODEL_USAGE_DATA}
        kinds={USAGE_KINDS}
        defaultMetric="tokens"
        onCompanySelect={(company) => setSelected(`已选中厂商：${company.name}`)}
        surface="clean"
      />
      <output className="min-h-4 text-xs text-muted-foreground">{selected}</output>
    </div>
  );
}

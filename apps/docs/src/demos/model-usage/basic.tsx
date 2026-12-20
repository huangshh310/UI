"use client";

import { ModelUsage } from "@matt-ui/motion";
import { USAGE_COMPANIES, USAGE_KINDS, USAGE_PREVIOUS } from "./data";

export default function ModelUsageBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <ModelUsage
        title="模型用量分布"
        since="近 30 天"
        companies={USAGE_COMPANIES}
        previous={USAGE_PREVIOUS}
        kinds={USAGE_KINDS}
        defaultMetric="tokens"
        surface="clean"
      />
    </div>
  );
}

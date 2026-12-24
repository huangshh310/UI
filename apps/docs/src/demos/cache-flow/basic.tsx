"use client";

import { CacheFlow } from "@matt-ui/motion";
import { CACHE_FLOW_SAMPLE_DATA } from "./data";

export default function CacheFlowBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[780px]">
      <CacheFlow data={CACHE_FLOW_SAMPLE_DATA} defaultRange="7d" />
    </div>
  );
}

"use client";

import { RunInspector } from "@matt-ui/motion";
import { RUN_INSPECTOR_SAMPLE_DATA } from "./data";

export default function RunInspectorBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[940px] py-2">
      <RunInspector data={RUN_INSPECTOR_SAMPLE_DATA} live loop speed={2.2} />
    </div>
  );
}

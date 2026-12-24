"use client";

import { RunInspector } from "@matt-ui/motion";
import { RUN_INSPECTOR_SAMPLE_DATA } from "./data";

export default function RunInspectorClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[940px] py-2">
      <RunInspector
        surface="classic"
        data={RUN_INSPECTOR_SAMPLE_DATA}
        live
        loop
        speed={2.2}
        defaultSelected="coder"
      />
    </div>
  );
}

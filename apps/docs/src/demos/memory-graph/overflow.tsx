"use client";

import { MemoryGraph } from "@matt-ui/ui";
import { OVERFLOW_DATA } from "./data";

export default function MemoryGraphOverflow() {
  return (
    <MemoryGraph
      title="访谈资料与权限"
      data={OVERFLOW_DATA}
      using={["audio-library"]}
      recalling={["audio"]}
    />
  );
}

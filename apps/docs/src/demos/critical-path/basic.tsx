"use client";

import { CriticalPath, type CriticalWhatIf } from "@matt-ui/motion";
import { useState } from "react";
import { RELEASE_RUN } from "./data";

export default function CriticalPathBasic() {
  const [whatIf, setWhatIf] = useState<CriticalWhatIf>();
  return (
    <CriticalPath
      data={RELEASE_RUN}
      title="Ship v2.4"
      edits={whatIf}
      onEditsChange={setWhatIf}
      labels={{ hint: "Try it: drag the end of translate to the left" }}
    />
  );
}

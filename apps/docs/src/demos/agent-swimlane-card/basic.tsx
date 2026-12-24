"use client";

import { AgentSwimlaneCard } from "@matt-ui/motion";
import { useMemo, useState } from "react";
import { buildSwimlaneDemoMenu, SWIMLANE_DEMO_DATA } from "./data";

export default function AgentSwimlaneCardBasicDemo() {
  const [notice, setNotice] = useState<string | null>(null);
  const data = useMemo(
    () => ({
      ...SWIMLANE_DEMO_DATA,
      menuItems: buildSwimlaneDemoMenu(setNotice),
    }),
    [],
  );

  return (
    <div className="flex min-h-[290px] w-full flex-col items-center justify-center gap-3 p-4">
      <AgentSwimlaneCard data={data} defaultOpen running loop defaultTime={4} speed={1.25} />
      {notice ? <p className="m-0 text-xs text-muted-foreground">{notice}</p> : null}
    </div>
  );
}

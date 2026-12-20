"use client";

import { RunTransit, type RunTransitStatus } from "@matt-ui/motion";
import { useState } from "react";

export default function RunTransitClassic() {
  const [status, setStatus] = useState<RunTransitStatus>("running");
  return (
    <RunTransit
      surface="classic"
      title="客户数据迁移"
      agent={{ id: "migrator", name: "迁移代理" }}
      from={{ code: "Postgres", label: "prod-eu-1" }}
      to={{ code: "Supabase", label: "eu-central-1" }}
      progress={status === "done" ? 1 : 0.62}
      eta={320_000}
      took={846_000}
      status={status}
      labels={{ action: status === "done" ? "重跑" : "切换状态" }}
      onAction={() =>
        setStatus((s) => (s === "running" ? "done" : s === "done" ? "failed" : "running"))
      }
    />
  );
}

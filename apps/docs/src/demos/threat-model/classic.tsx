"use client";

import { ThreatModel } from "@matt-ui/motion";
import { CI_SANDBOX_THREAT_DATA } from "./data";

export default function ThreatModelClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <ThreatModel title="CI 代理权限边界审查" data={CI_SANDBOX_THREAT_DATA} surface="classic" />
    </div>
  );
}

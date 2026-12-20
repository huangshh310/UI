"use client";

import { SelfReviewLoop } from "@matt-ui/motion";
import { MIGRATION_ROUNDS } from "./data";

export default function SelfReviewLoopClassic() {
  return (
    <div className="mx-auto w-full max-w-[38rem]">
      <SelfReviewLoop
        critic={{ id: "dba", name: "DBA 审查" }}
        maxRounds={3}
        data={MIGRATION_ROUNDS}
        surface="classic"
        task="审核生产库索引变更脚本"
        threshold={8.0}
        title="Classic 自评托盘"
        writer={{ id: "coder", name: "迁移代理" }}
      />
    </div>
  );
}

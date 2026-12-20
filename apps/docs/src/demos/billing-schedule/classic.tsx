"use client";

import { BillingSchedule } from "@matt-ui/motion";

export function BillingScheduleClassic() {
  return (
    <div className="mx-auto flex w-full max-w-[38rem] justify-center">
      <BillingSchedule
        currency="$"
        defaultDuration="3m"
        defaultLines={[
          {
            id: "c-setup",
            kind: "product",
            name: "初始化部署费",
            repeat: "once",
            price: 4999,
            billed: "advance",
          },
          {
            id: "c-license",
            kind: "product",
            name: "平台企业版许可",
            repeat: "monthly",
            price: 1200,
            billed: "arrears",
          },
          { id: "c-discount", kind: "discount", percent: 10 },
          { id: "c-min", kind: "minimum", amount: 10000 },
        ]}
        defaultStart="2026-02-15"
        phase="上线推广阶段"
        surface="classic"
        title="创建计费排期"
      />
    </div>
  );
}

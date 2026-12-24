"use client";

import { ClientContext, type ClientContextData } from "@matt-ui/motion";

interface ExternalAccountSnapshot {
  workspaceOwner: string;
  accounts: {
    code: string;
    title: string;
    currency: string;
    arr: string;
    cash: string;
    trend: number[];
    memo: string;
  }[];
}

const RAW_RESPONSE: ExternalAccountSnapshot = {
  workspaceOwner: "林澈",
  accounts: [
    {
      code: "acct-sh-01",
      title: "星河精密制造",
      currency: "CNY",
      arr: "¥2.40M",
      cash: "¥8.60M",
      trend: [1.8, 1.95, 2.05, 2.18, 2.3, 2.4],
      memo: "华东区产线二期增购已进入法务终审，预计本月底归档。",
    },
  ],
};

const adaptExternalAccount = (source: ExternalAccountSnapshot): ClientContextData => ({
  me: { name: source.workspaceOwner, initials: "LC" },
  clients: source.accounts.map((item) => ({
    id: item.code,
    name: item.title,
    meta: `${item.title} · ${item.currency} · 外部 ERP 实时映射`,
    mark: item.title.charAt(0),
    markTone: "signal",
    syncedLabel: "已同步 · 刚刚",
    kpis: [
      {
        id: "arr",
        label: "年度合同额",
        value: item.arr,
        previousLabel: "上月 ¥2.24M",
        deltaPercent: 7.1,
        series: item.trend,
        tone: "signal",
      },
      {
        id: "cash",
        label: "可用余额",
        value: item.cash,
        previousLabel: "上月 ¥8.10M",
        deltaPercent: 6.2,
        series: [7.6, 7.8, 7.9, 8.1, 8.35, 8.6],
        tone: "emerald",
      },
    ],
    reports: [
      {
        id: "erp-brief",
        title: "季度回款简报",
        updatedAt: "今天",
        summary: "合同回款节奏领先季度计划 6%，应收账款周转天数缩短 4 天。",
      },
    ],
    context: [
      {
        id: "memo-1",
        kind: "note",
        author: source.workspaceOwner,
        authorInitials: "LC",
        timestamp: "今天",
        text: `${item.memo} 详细数据见 @季度回款简报。`,
      },
    ],
  })),
});

export default function ClientContextAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[820px]">
      <ClientContext data={RAW_RESPONSE} adapter={adaptExternalAccount} />
    </div>
  );
}

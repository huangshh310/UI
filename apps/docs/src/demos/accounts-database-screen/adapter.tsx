"use client";

import { AccountsDatabaseScreen, type AccountsDatabaseScreenData } from "@matt-ui/screens";
import { RAW_PROSPECT_FEED, type RawProspectFeed } from "./data";

const adaptProspectFeed = (raw: RawProspectFeed): AccountsDatabaseScreenData => ({
  title: raw.catalogTitle,
  agentStatusLabel: raw.monitorState,
  accounts: raw.companies.map((company) => ({
    id: company.key,
    name: company.title,
    domain: company.host,
    websiteUrl: `https://${company.host}`,
    industry: company.vertical,
    latestSignal: { id: `${company.key}-sig`, label: company.trigger, tone: "success" },
    teamSize: company.staff,
    teamGrowthPercent: company.deltaPct,
    fitScore: company.score,
    keyContact: company.owner,
  })),
});

export default function AccountsDatabaseScreenAdapterDemo() {
  return (
    <AccountsDatabaseScreen
      data={RAW_PROSPECT_FEED}
      adapter={adaptProspectFeed}
      labels={{
        colSignal: "核心商机触发器",
        saveAction: "加入清单",
        savedAction: "已在清单",
      }}
    />
  );
}

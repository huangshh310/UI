"use client";

import { CrmScreen, type CrmScreenData } from "@matt-ui/screens";
import { RAW_PIPELINE_SNAPSHOT, type RawPipelineSnapshot } from "./data";

const adaptPipelineSnapshot = (raw: RawPipelineSnapshot): CrmScreenData => ({
  title: raw.workspaceName,
  subtitle: "由外部商机快照通过 adapter 实时转换",
  stages: [
    { id: "lead", label: "线索培育", tone: "neutral" },
    { id: "review", label: "方案复审", tone: "primary" },
    { id: "won", label: "正式成交", tone: "success" },
  ],
  views: [
    { id: "all", label: "全部商机", closable: false },
    { id: "hot", label: "高概率商机", filter: { minProbability: 65 } },
  ],
  companies: raw.items.map((item) => ({
    id: item.code,
    name: item.org,
    industry: item.sector,
    stageId: item.status,
    owner: item.rep,
    amount: item.arr,
    probability: item.score,
  })),
});

export default function CrmScreenAdapterDemo() {
  return (
    <CrmScreen
      data={RAW_PIPELINE_SNAPSHOT}
      adapter={adaptPipelineSnapshot}
      labels={{ createCompany: "录入新商机", totalPipelineLabel: "季度总额" }}
    />
  );
}

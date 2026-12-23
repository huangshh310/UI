"use client";

import { BrandRegionsScreen, type BrandRegionsScreenData } from "@matt-ui/screens";
import { RAW_REGIONAL_VISIBILITY_PAYLOAD, type RawRegionalVisibilityPayload } from "./data";

const adaptRegionalVisibility = (raw: RawRegionalVisibilityPayload): BrandRegionsScreenData => ({
  title: raw.reportTitle,
  brandName: raw.brand,
  regions: raw.items.map((item) => ({
    id: item.regionKey,
    code: item.isoCode,
    name: item.regionName,
    visibility: item.visibilityPct,
    visibilityDelta: item.visibilityChange,
    shareOfVoice: item.sovPct,
    shareOfVoiceDelta: item.sovChange,
    sentiment: item.sentimentScore,
    sentimentDelta: item.sentimentChange,
    mentions: item.citationTotal,
  })),
});

export default function BrandRegionsScreenAdapterDemo() {
  return (
    <BrandRegionsScreen
      data={RAW_REGIONAL_VISIBILITY_PAYLOAD}
      adapter={adaptRegionalVisibility}
      labels={{ visibilityMetric: "回答可见度" }}
    />
  );
}

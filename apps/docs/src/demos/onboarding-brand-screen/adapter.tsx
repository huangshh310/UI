"use client";

import { OnboardingBrandScreen, type OnboardingBrandScreenData } from "@matt-ui/screens";
import { RAW_BRAND_EXTRACTION_PAYLOAD, type RawBrandExtractionPayload } from "./data";

const adaptBrandExtraction = (raw: RawBrandExtractionPayload): OnboardingBrandScreenData => ({
  title: raw.pageHeading,
  sourceDomain: raw.detectedHost,
  companyName: raw.legalName,
  aliases: raw.confirmedTags,
  recommendedAliases: raw.extractedHints,
  greeting: raw.openingLine,
});

export default function OnboardingBrandScreenAdapterDemo() {
  return (
    <OnboardingBrandScreen
      data={RAW_BRAND_EXTRACTION_PAYLOAD}
      adapter={adaptBrandExtraction}
      labels={{ continueAction: "确认并启用助手" }}
    />
  );
}

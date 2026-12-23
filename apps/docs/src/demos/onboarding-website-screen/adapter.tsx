"use client";

import { OnboardingWebsiteScreen, type OnboardingWebsiteScreenData } from "@matt-ui/screens";
import { RAW_CRAWL_FEED_PAYLOAD, type RawCrawlFeedPayload } from "./data";

const adaptCrawlFeed = (raw: RawCrawlFeedPayload): OnboardingWebsiteScreenData => ({
  title: raw.stepTitle,
  subtitle: raw.summary,
  sources: raw.domains.map((item) => ({
    id: item.key,
    url: item.href,
    category: item.group,
    status: item.state,
    pageCount: item.docsCount,
  })),
});

export default function OnboardingWebsiteScreenAdapterDemo() {
  return (
    <OnboardingWebsiteScreen
      data={RAW_CRAWL_FEED_PAYLOAD}
      adapter={adaptCrawlFeed}
      labels={{ continueAction: "保存站点来源并继续" }}
    />
  );
}

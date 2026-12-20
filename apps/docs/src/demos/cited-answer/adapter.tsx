"use client";

import { CitedAnswer } from "@matt-ui/ui";
import { SEARCH_API_RESPONSE, toCitedAnswerData } from "./data";

export default function CitedAnswerAdapterDemo() {
  return (
    <CitedAnswer
      className="max-w-[440px]"
      title="Search synthesis"
      data={SEARCH_API_RESPONSE}
      adapter={toCitedAnswerData}
      defaultOpen="rfc"
      formatDate={(date) => `Published ${String(date)}`}
      labels={{
        sourcesCount: (n) => `${n} source`,
        pagesRead: (n) => `${n} pages read`,
        openSource: "Open source",
        copyQuote: "Copy quote",
        copied: "Copied",
        copySuccess: "Quote copied",
        closePreview: "Close source",
        quoteFrom: (site) => `Excerpt from ${site}`,
        citationSummary: (total, cited) => `${cited} of ${total} sentences cited`,
      }}
    />
  );
}

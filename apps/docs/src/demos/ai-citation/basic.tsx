"use client";

import { AiCitation } from "@matt-ui/ui";
import { ARCHITECTURE_CITATION_DATA } from "./data";

export default function AiCitationBasicDemo() {
  return <AiCitation className="w-full max-w-2xl" data={ARCHITECTURE_CITATION_DATA} />;
}

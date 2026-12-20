"use client";

import { AiCitation } from "@matt-ui/ui";
import { POPOVER_CITATION_DATA } from "./data";

export default function AiCitationApiDemo() {
  return <AiCitation className="w-full max-w-2xl" variant="popover" data={POPOVER_CITATION_DATA} />;
}

"use client";

import { AgentGallery } from "@matt-ui/motion";
import { AGENT_GALLERY_SAMPLE_DATA } from "./data";

export default function AgentGalleryClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[960px]">
      <AgentGallery data={AGENT_GALLERY_SAMPLE_DATA} surface="classic" />
    </div>
  );
}

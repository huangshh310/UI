"use client";

import { AgentGallery, type GalleryItem } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_GALLERY_SAMPLE_DATA } from "./data";

interface ExternalCatalogPayload {
  sectionHeading: string;
  sectionSummary: string;
  records: readonly GalleryItem[];
}

const EXTERNAL_PAYLOAD: ExternalCatalogPayload = {
  sectionHeading: "通过 Adapter 接入的业务智能体目录",
  sectionSummary: "外部状态条与画廊内部手风琴共享受控 activeIndex，支持双向实时联动。",
  records: AGENT_GALLERY_SAMPLE_DATA.items,
};

export default function AgentGalleryAdapterDemo() {
  const [activeIndex, setActiveIndex] = useState(3);

  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5">
        <span className="text-xs text-muted-foreground">外部受控切换当前居中智能体</span>
        <div className="flex flex-wrap gap-1.5">
          {EXTERNAL_PAYLOAD.records.map((item, idx) => (
            <Button
              key={item.id}
              size="sm"
              variant={activeIndex === idx ? "primary" : "outline"}
              onClick={() => setActiveIndex(idx)}
            >
              {item.name}
            </Button>
          ))}
        </div>
      </div>
      <AgentGallery
        data={EXTERNAL_PAYLOAD}
        adapter={(raw) => ({
          title: raw.sectionHeading,
          subtitle: raw.sectionSummary,
          items: raw.records,
        })}
        activeIndex={activeIndex}
        onIndexChange={(idx) => setActiveIndex(idx)}
      />
    </div>
  );
}

"use client";

/**
 * 示例：AiCitation 无框内联溯源流（inline），模拟 Perplexity 风格生活指南回答。
 */
import { AiCitation, type AiCitationSource } from "@matt-ui/ui";

const COFFEE_SOURCES: AiCitationSource[] = [
  {
    id: "sca",
    index: 1,
    title: "SCA 黄金杯萃取水温与研磨区间",
    domain: "sca.coffee/research",
    badge: "GUIDE",
    score: "97% 匹配",
    publishedAt: "2026-09",
    snippet: "浅烘埃塞俄比亚水洗豆建议 90–92°C 水温配合 1:15 至 1:16 粉水比，保留柑橘与白花甜感。",
  },
  {
    id: "water",
    index: 2,
    title: "冲煮水质 TDS 与酸质清晰度实测",
    domain: "baristahustle.com",
    badge: "LAB",
    score: "93% 匹配",
    publishedAt: "2026-08",
    snippet: "总溶解固体（TDS）落在 60–90ppm 且低碳酸氢根软水下，尾段涩感显著降低。",
  },
];

export default function AiCitationInlineDemo() {
  return (
    <div className="w-full max-w-2xl rounded-2xl border border-solid border-border/80 bg-card p-5 shadow-xs dark:border-white/10">
      <AiCitation
        variant="inline"
        answer="手冲浅烘耶加雪菲建议采用 91°C 水温与 1:15 粉水比，搭配 60–90ppm 软水即可获得干净通透的柑橘花香。"
        sources={COFFEE_SOURCES}
      />
    </div>
  );
}

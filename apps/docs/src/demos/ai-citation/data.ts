import type { AiCitationData } from "@matt-ui/ui";

export const ARCHITECTURE_CITATION_DATA: AiCitationData = {
  answer:
    "组件平台遵循单交互底座规约，在浅色与深色下自动维持 WCAG AA 对比度，并通过扁平化生成器输出零冗余 Registry 单文件。",
  sources: [
    {
      id: "adr",
      index: 1,
      title: "ADR-001 交互底座选型规约",
      domain: "docs/architecture",
      badge: "ADR",
      score: 98,
      publishedAt: "2026-11",
      snippet:
        "一个组件的交互行为只来自一个交互底座；对外统一暴露自有类型接口，保持底层实现可替换。",
    },
    {
      id: "wcag",
      index: 2,
      title: "WCAG 1.4.11 双主题对比度门禁",
      domain: "packages/tokens",
      badge: "SPEC",
      score: 95,
      publishedAt: "2026-11",
      snippet: "所有前景与表面对比度不低于 4.5:1，输入框边线与焦点环对背景不低于 3:1。",
    },
    {
      id: "reg",
      index: 3,
      title: "组件 Registry 源码扁平化器",
      domain: "scripts/registry",
      badge: "CODE",
      score: 91,
      publishedAt: "2026-11",
      snippet: "兄弟目录导入自动登记为 registryDependencies，使用者单条命令即可拉取完整依赖图。",
    },
  ],
};

export const POPOVER_CITATION_DATA: AiCitationData = {
  answer:
    "浮层与阴影配方在构建阶段统一收敛至 CSS 变量，确保磨砂背景与高对比度文本在浅色/深色主题间保持一致。",
  sources: [
    {
      id: "c1",
      index: 1,
      title: "C 端物理高光与多层阴影规范",
      domain: "packages/tokens/shadows.css",
      url: "https://github.com/huangshh310/UI",
      badge: "CSS",
      score: 99,
      publishedAt: "2026-11",
      snippet: "通过 inset 0 1px 0 顶部内高光与底部微斜切唇边，赋予按钮与卡片真实触感。",
    },
    {
      id: "c2",
      index: 2,
      title: "四周圆角悬浮 Sheet 布局设计",
      domain: "packages/ui/sheet.variants.ts",
      url: "https://github.com/huangshh310/UI",
      badge: "UI",
      score: 96,
      publishedAt: "2026-11",
      snippet: "默认 inset=true 保持与视口上下及侧边 16px 呼吸间距，四周采用 16px 圆角。",
    },
  ],
};

export const COFFEE_CITATION_DATA: AiCitationData = {
  answer:
    "手冲浅烘耶加雪菲建议采用 91°C 水温与 1:15 粉水比，搭配 60–90ppm 软水即可获得干净通透的柑橘花香。",
  sources: [
    {
      id: "sca",
      index: 1,
      title: "SCA 黄金杯萃取水温与研磨区间",
      domain: "sca.coffee/research",
      badge: "GUIDE",
      score: 97,
      publishedAt: "2026-09",
      snippet:
        "浅烘埃塞俄比亚水洗豆建议 90–92°C 水温配合 1:15 至 1:16 粉水比，保留柑橘与白花甜感。",
    },
    {
      id: "water",
      index: 2,
      title: "冲煮水质 TDS 与酸质清晰度实测",
      domain: "baristahustle.com",
      badge: "LAB",
      score: 93,
      publishedAt: "2026-08",
      snippet: "总溶解固体（TDS）落在 60–90ppm 且低碳酸氢根软水下，尾段涩感显著降低。",
    },
  ],
};

/** 模拟后端 RAG 检索接口返回的原始结构 */
export interface RagSearchResponse {
  reply: string;
  hits: {
    chunkId: string;
    docTitle: string;
    origin: string;
    href?: string;
    tag?: string;
    similarity: number;
    indexedAt: string;
    excerpt: string;
  }[];
}

export const RAG_SEARCH_RESPONSE: RagSearchResponse = {
  reply:
    "Rate limits are enforced per workspace using a sliding 60-second window and return Retry-After headers on 429 responses.",
  hits: [
    {
      chunkId: "doc-rate",
      docTitle: "API Rate Limiting Policy",
      origin: "docs.acme.dev/rate-limits",
      href: "https://example.com/docs/rate-limits",
      tag: "API",
      similarity: 0.96,
      indexedAt: "2026-10-12",
      excerpt:
        "Standard tier workspaces allow 600 requests per minute with burst protection across regional edges.",
    },
    {
      chunkId: "doc-retry",
      docTitle: "Client Retry & Backoff Guide",
      origin: "docs.acme.dev/retries",
      href: "https://example.com/docs/retries",
      tag: "SDK",
      similarity: 0.91,
      indexedAt: "2026-09-28",
      excerpt:
        "Respect the Retry-After response header and apply jittered exponential backoff for transient 429 or 503 statuses.",
    },
  ],
};

export const toCitationData = (res: RagSearchResponse): AiCitationData => ({
  answer: res.reply,
  sources: res.hits.map((hit, index) => ({
    id: hit.chunkId,
    index: index + 1,
    title: hit.docTitle,
    domain: hit.origin,
    url: hit.href,
    badge: hit.tag,
    score: Math.round(hit.similarity * 100),
    publishedAt: hit.indexedAt,
    snippet: hit.excerpt,
  })),
});

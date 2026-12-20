import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiCitation, type AiCitationData, type AiCitationSource } from "../../index.js";

afterEach(cleanup);

const SAMPLE_DATA: AiCitationData = {
  answer: "组件平台遵循单交互底座规约，并在双主题下维持高对比度。",
  sources: [
    {
      id: "adr",
      index: 1,
      title: "ADR-001 交互底座选型规约",
      domain: "docs/architecture",
      badge: "ADR",
      score: 98,
      publishedAt: "2026-11",
      snippet: "一个组件的交互行为只来自一个交互底座。",
    },
    {
      id: "wcag",
      index: 2,
      title: "WCAG 1.4.11 双主题对比度门禁",
      domain: "packages/tokens",
      badge: "SPEC",
      score: "95% 匹配",
      publishedAt: "2026-11",
      snippet: "所有前景与表面对比度不低于 4.5:1。",
    },
  ],
};

describe("AiCitation", () => {
  it("点击引用胶囊切换展示的检索片段并触发 onSelect 与 onActiveIdChange", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(source: AiCitationSource) => void>();
    const onActiveIdChange = vi.fn<(id: string) => void>();

    render(
      <AiCitation data={SAMPLE_DATA} onSelect={onSelect} onActiveIdChange={onActiveIdChange} />,
    );
    expect(screen.getByText(/一个组件的交互行为只来自一个交互底座/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /WCAG 1\.4\.11/ }));
    expect(onActiveIdChange).toHaveBeenCalledWith("wcag");
    expect(onSelect).toHaveBeenCalledWith(SAMPLE_DATA.sources[1]);
    expect(screen.getByText(/所有前景与表面对比度不低于 4\.5:1/)).toBeTruthy();
  });

  it("支持 popover 磨砂浮层变体与带安全外链 URL 的文档来源，拦截危险协议", () => {
    const { container, rerender } = render(
      <AiCitation
        variant="popover"
        data={{
          sources: [
            {
              id: "doc",
              index: 1,
              title: "Design Token Contrast Guide",
              domain: "w3.org/WCAG22",
              url: "https://www.w3.org/TR/WCAG22/",
              publishedAt: "2026-10",
              snippet: "文本与背景保持 4.5:1 以上对比度。",
            },
          ],
        }}
      />,
    );
    expect(container.querySelector('[data-variant="popover"]')).toBeTruthy();
    const link = screen.getByRole("link", { name: /w3\.org\/WCAG22/ });
    expect(link.getAttribute("href")).toBe("https://www.w3.org/TR/WCAG22/");

    rerender(
      <AiCitation
        data={{
          sources: [
            {
              id: "xss",
              index: 1,
              title: "恶意注入文档",
              domain: "evil.test",
              url: "javascript:alert(1)",
              snippet: "不应渲染为可点击外链。",
            },
          ],
        }}
      />,
    );
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("支持通过 adapter 转换自有 RAG 接口数据，并覆盖 labels、formatValue 与 formatDate", () => {
    interface RagResponse {
      summary: string;
      chunks: {
        docId: string;
        heading: string;
        host: string;
        excerpt: string;
        confidence: number;
        updated: number;
      }[];
    }
    const response: RagResponse = {
      summary: "Verified via knowledge base.",
      chunks: [
        {
          docId: "k1",
          heading: "Caching Policy",
          host: "docs.internal",
          excerpt: "Responses expire after 60 seconds.",
          confidence: 92,
          updated: Date.UTC(2026, 9, 15),
        },
      ],
    };
    render(
      <AiCitation
        title="Grounded Answer"
        data={response}
        adapter={(src) => ({
          answer: src.summary,
          sources: src.chunks.map((chunk, i) => ({
            id: chunk.docId,
            index: i + 1,
            title: chunk.heading,
            domain: chunk.host,
            snippet: chunk.excerpt,
            score: chunk.confidence,
            publishedAt: chunk.updated,
          })),
        })}
        formatValue={(score) => `${score}pts`}
        formatDate={() => "2026-10-15"}
        labels={{
          sourcesHeading: "Sources",
          relevance: (score) => `Match ${score}`,
          updatedAt: (date) => `Updated ${date}`,
        }}
      />,
    );
    expect(screen.getByText("Sources")).toBeTruthy();
    expect(screen.getByText("Match 92pts")).toBeTruthy();
    expect(screen.getByText(/Updated 2026-10-15/)).toBeTruthy();
  });

  it("缺失数据时进入空态，覆盖加载态、错误态与重试回调，并支持受控 activeId", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const onActiveIdChange = vi.fn<(id: string) => void>();

    const view = render(<AiCitation title="检索溯源" />);
    expect(screen.getByText("检索溯源")).toBeTruthy();
    expect(screen.getByText("暂无引用来源")).toBeTruthy();

    view.rerender(<AiCitation title="检索溯源" status="loading" labels={{ loading: "检索中" }} />);
    expect(view.container.querySelector("[data-slot=ai-citation]")?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByText("检索中")).toBeTruthy();

    view.rerender(
      <AiCitation
        title="检索溯源"
        status="error"
        error="知识库检索超时"
        onRetry={onRetry}
        labels={{ retry: "重新检索" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("知识库检索超时");
    await user.click(screen.getByRole("button", { name: "重新检索" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    view.rerender(
      <AiCitation data={SAMPLE_DATA} activeId="wcag" onActiveIdChange={onActiveIdChange} />,
    );
    expect(screen.getByText(/所有前景与表面对比度不低于 4\.5:1/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "引用 1" }));
    expect(onActiveIdChange).toHaveBeenCalledWith("adr");
  });
});

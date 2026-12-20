import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CitedAnswer,
  type CitedAnswerData,
  type CitedSegment,
  type CitedSource,
} from "../../index.js";

afterEach(cleanup);

const guide: CitedSource = {
  id: "guide",
  title: "缓存指南",
  site: "手册",
  url: "https://example.org/http",
  date: "2026-07-01",
  quote: "缓存 a+b 和 [1]，再次读取 a+b。",
  highlight: ["[1]", "a+b", "", "不存在"],
};
const sources: CitedSource[] = [guide, { id: "notes", site: "周报", title: "调试笔记" }];
const segments: CitedSegment[] = [
  { text: "可复用。", cite: ["notes", "guide"] },
  { text: " 需验证。 ", cite: ["guide"] },
  { text: "补充。", paragraph: true, cite: ["missing"] },
];
const answerData: CitedAnswerData = { segments, sources, pagesRead: 12 };

describe("CitedAnswer", () => {
  it("按资料顺序编号，按正文顺序聚焦，区分单个引用与来源的全部引句", async () => {
    const user = userEvent.setup();
    render(<CitedAnswer data={answerData} />);
    expect(screen.getByText(/2 个来源 · 已阅读 12 页/)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("3 句中有 2 句标注了来源");
    const paragraphs = screen.getAllByRole("paragraph");
    expect(paragraphs.map((p) => p.textContent)).toEqual(["可复用。21 需验证。1 ", "补充。"]);
    await user.tab();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("来源 2：周报 · 调试笔记");
    await user.tab();
    expect(screen.getByRole("status").textContent).toBe("手册 · 缓存指南");
    expect(screen.getByText("可复用。").hasAttribute("data-highlighted")).toBe(true);
    expect(screen.getByText("需验证。").hasAttribute("data-highlighted")).toBe(false);
    await user.hover(screen.getAllByText("手册")[0]!);
    expect(screen.getByRole("status").textContent).toBe("手册 · 被 2 句引用");
    expect(screen.getByText("需验证。").hasAttribute("data-highlighted")).toBe(true);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("点击或按键切换预览，Esc 和关闭按钮将焦点还给对应的来源标签", async () => {
    const user = userEvent.setup();
    const changes: (string | null)[] = [];
    const change = (id: string | null) => changes.push(id);
    render(<CitedAnswer data={answerData} onPreviewChange={change} />);
    const [first, second] = screen.getAllByRole("button", {
      name: /^来源 \d/,
    });
    const guideChip = screen.getByRole("button", { name: /手册 1.*缓存指南/ });
    const notesChip = screen.getByRole("button", { name: /周报 2.*调试笔记/ });
    await user.tab();
    await user.keyboard("{Enter}");
    expect(first?.getAttribute("aria-controls")).toBe(
      screen.getByRole("region", { name: /调试笔记/ }).id,
    );
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByRole("button", { name: "复制引文" })).toBeNull();
    await user.tab();
    await user.keyboard(" ");
    expect(second?.getAttribute("aria-expanded")).toBe("true");
    expect(guideChip?.getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(guideChip);
    expect(screen.queryByRole("region")).toBeNull();
    await user.keyboard("{End}{ArrowRight}");
    expect(document.activeElement).toBe(notesChip);
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(guideChip);
    await user.keyboard("{ArrowRight}{Home}{Enter}");
    await user.click(screen.getByRole("button", { name: "关闭来源" }));
    expect(document.activeElement).toBe(guideChip);
    expect(changes).toEqual(["notes", "guide", null, "guide", null]);
  });

  it("按字面值标记多处匹配，复制不含标记的完整原文，打开有效外链", async () => {
    const user = userEvent.setup();
    render(<CitedAnswer data={answerData} defaultOpen="guide" />);
    const preview = within(screen.getByRole("region", { name: /缓存指南/ }));
    expect(preview.getAllByText(/.+/, { selector: "mark" }).map((m) => m.textContent)).toEqual([
      "a+b",
      "[1]",
      "a+b",
    ]);
    const link = preview.getByRole("link", { name: "打开来源" });
    expect(link.getAttribute("href")).toBe(guide.url);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
    await user.click(preview.getByRole("button", { name: "复制引文" }));
    expect(await navigator.clipboard.readText()).toBe(guide.quote);
    expect(screen.getByRole("status").textContent).toBe("已复制引文");
    await user.click(screen.getByText("手册"));
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("拒绝危险协议，来源回调接管导航，底栏操作独立触发且未提供时不渲染", async () => {
    const user = userEvent.setup();
    const onOpenSource = vi.fn<(source: CitedSource) => void>();
    const onAction = vi.fn<() => void>();
    const view = render(
      <CitedAnswer
        data={answerData}
        defaultOpen="guide"
        actionLabel="追问"
        onAction={onAction}
        onOpenSource={onOpenSource}
      />,
    );
    expect(screen.queryByRole("link")).toBeNull();
    await user.click(screen.getByRole("button", { name: "打开来源" }));
    expect(onOpenSource).toHaveBeenCalledWith(guide);
    await user.click(screen.getByRole("button", { name: "追问" }));
    expect(onAction).toHaveBeenCalledTimes(1);

    for (const url of [
      "javascript:alert(1)",
      "vbscript:bad",
      "data:text/html,bad",
      "//example.org",
    ]) {
      view.rerender(
        <CitedAnswer data={{ segments, sources: [{ ...guide, url }] }} defaultOpen="guide" />,
      );
      expect(screen.queryByRole("link")).toBeNull();
      expect(screen.queryByRole("button", { name: "打开来源" })).toBeNull();
      expect(screen.queryByRole("button", { name: "追问" })).toBeNull();
    }
  });

  it("支持 adapter 转换、受控 open、labels 与 formatDate 覆盖", async () => {
    const user = userEvent.setup();
    interface RawAnswer {
      items: { body: string; refs?: string[] }[];
      refs: { key: string; host: string; heading: string; publishedAt: number }[];
    }
    const raw: RawAnswer = {
      items: [{ body: "缓存可减少延迟。", refs: ["r1"] }],
      refs: [
        { key: "r1", host: "Docs", heading: "Cache Guide", publishedAt: Date.UTC(2026, 6, 1) },
      ],
    };
    const onPreviewChange = vi.fn<(id: string | null) => void>();

    render(
      <CitedAnswer
        data={raw}
        adapter={(src) => ({
          segments: src.items.map((item) => ({ text: item.body, cite: item.refs })),
          sources: src.refs.map((ref) => ({
            id: ref.key,
            site: ref.host,
            title: ref.heading,
            date: ref.publishedAt,
          })),
        })}
        open="r1"
        onPreviewChange={onPreviewChange}
        formatDate={() => "2026-07-01"}
        labels={{
          sourcesCount: (n) => `${n} sources`,
          closePreview: "Close source",
          quoteFrom: (site) => `From ${site}`,
        }}
      />,
    );

    expect(screen.getByText("1 sources")).toBeTruthy();
    expect(screen.getByText("Docs · 2026-07-01")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("From Docs");
    await user.click(screen.getByRole("button", { name: "Close source" }));
    expect(onPreviewChange).toHaveBeenCalledWith(null);
    // 受控模式下外部未修改 open 时预览仍保持展开
    expect(screen.getByRole("region", { name: /Cache Guide/ })).toBeTruthy();
  });

  it("支持 empty / loading / error 状态与 onRetry，且保持标题可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(<CitedAnswer title="检索综述" />);
    expect(screen.getByText("检索综述")).toBeTruthy();
    expect(screen.getByText("暂无数据")).toBeTruthy();

    rerender(
      <CitedAnswer title="检索综述" status="loading" labels={{ loading: "正在检索来源" }} />,
    );
    expect(screen.getByText("检索综述")).toBeTruthy();
    expect(screen.getByText("正在检索来源")).toBeTruthy();

    rerender(
      <CitedAnswer title="检索综述" status="error" error="检索服务超时" onRetry={onRetry} />,
    );
    expect(screen.getByText("检索综述")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("检索服务超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

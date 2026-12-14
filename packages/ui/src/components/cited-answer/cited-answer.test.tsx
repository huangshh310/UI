import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { CitedAnswer, type CitedSegment, type CitedSource } from "../../index.js";

afterEach(cleanup);

const guide: CitedSource = {
  id: "guide",
  title: "缓存指南",
  site: "手册",
  url: "https://example.org/http",
  quote: "缓存 a+b 和 [1]，再次读取 a+b。",
  highlight: ["[1]", "a+b", "", "不存在"],
};
const sources: CitedSource[] = [guide, { id: "notes", site: "周报", title: "调试笔记" }];
const segments: CitedSegment[] = [
  { text: "可复用。", cite: ["notes", "guide"] },
  { text: " 需验证。 ", cite: ["guide"] },
  { text: "补充。", paragraph: true, cite: ["missing"] },
];

describe("CitedAnswer", () => {
  it("按资料顺序编号，按正文顺序聚焦，区分单个引用与来源的全部引句", async () => {
    const user = userEvent.setup();
    render(<CitedAnswer segments={segments} sources={sources} pagesRead={12} />);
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
    render(<CitedAnswer segments={segments} sources={sources} onPreviewChange={change} />);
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
    render(<CitedAnswer segments={segments} sources={sources} defaultOpen="guide" />);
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
  it("拒绝危险协议，来源回调接管导航，底栏操作独立触发", async () => {
    const user = userEvent.setup();
    const opened: CitedSource[] = [];
    const open = (item: CitedSource) => opened.push(item);
    let clicks = 0;
    const action = { label: "追问", onClick: () => clicks++ };
    const props = { segments, sources, defaultOpen: "guide", action };
    const view = render(<CitedAnswer {...props} onOpenSource={open} />);
    expect(screen.queryByRole("link")).toBeNull();
    await user.click(screen.getByRole("button", { name: "打开来源" }));
    expect(opened).toEqual([guide]);
    await user.click(screen.getByRole("button", { name: "追问" }));
    expect(clicks).toBe(1);
    for (const url of [
      "javascript:alert(1)",
      "vbscript:bad",
      "data:text/html,bad",
      "//example.org",
    ]) {
      view.rerender(<CitedAnswer {...props} sources={[{ ...guide, url }]} />);
      expect(screen.queryByRole("link")).toBeNull();
      expect(screen.queryByRole("button", { name: "打开来源" })).toBeNull();
    }
  });
});

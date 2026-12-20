import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiResponse, safeHref, type AiResponseData } from "../../index.js";

afterEach(cleanup);

interface RawMessagePayload {
  markdown: string;
  citations: { key: string; name: string; href: string; excerpt?: string }[];
}

describe("safeHref", () => {
  it("允许安全协议与站内相对路径，拦截 XSS 协议与凭据注入", () => {
    expect(safeHref("https://matt-ui.dev/docs")).toBe("https://matt-ui.dev/docs");
    expect(safeHref("mailto:hello@matt-ui.dev")).toBe("mailto:hello@matt-ui.dev");
    expect(safeHref("/components/button")).toBe("/components/button");
    expect(safeHref("#section")).toBe("#section");

    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(safeHref("//evil.example/path")).toBeNull();
    expect(safeHref("https://user:pass@evil.example")).toBeNull();
  });
});

describe("AiResponse", () => {
  it("安全渲染 Markdown 标题、代码、表格并剔除危险链接", () => {
    const md = [
      "## 方案建议",
      "推荐使用 **React 19** 与 `Tailwind v4`，参考 [文档](https://matt-ui.dev) 和 [危险](javascript:alert(1))。",
      "```ts",
      "const ok = true;",
      "```",
    ].join("\n");

    render(
      <AiResponse data={{ content: md }} model="Matt AI" modelBadge="200K" timestamp="1.2s" />,
    );

    expect(screen.getByText("Matt AI")).toBeTruthy();
    expect(screen.getByText("200K")).toBeTruthy();
    expect(screen.getByText("1.2s")).toBeTruthy();
    expect(screen.getByText("方案建议")).toBeTruthy();
    expect(screen.getByText("const ok = true;")).toBeTruthy();

    const safeLink = screen.getByRole("link", { name: "文档" });
    expect(safeLink.getAttribute("href")).toBe("https://matt-ui.dev/");
    expect(screen.queryByRole("link", { name: "危险" })).toBeNull();
    expect(screen.getByText("危险")).toBeTruthy();
  });

  it("支持 adapter 转换自有消息结构与受控展开状态", () => {
    const payload: RawMessagePayload = {
      markdown: "已完成检查。",
      citations: [
        { key: "c1", name: "接口文档", href: "https://matt-ui.dev/api", excerpt: "状态与适配协议" },
      ],
    };
    const onSourcesOpenChange = vi.fn<(open: boolean) => void>();

    render(
      <AiResponse
        data={payload}
        adapter={(raw: RawMessagePayload): AiResponseData => ({
          content: raw.markdown,
          sources: raw.citations.map((c) => ({
            id: c.key,
            title: c.name,
            url: c.href,
            snippet: c.excerpt,
          })),
        })}
        sourcesOpen={false}
        onSourcesOpenChange={onSourcesOpenChange}
        labels={{ sourcesSummary: (count) => `Sources (${count})` }}
      />,
    );

    expect(screen.getByText("已完成检查。")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Sources (1)" }));
    expect(onSourcesOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("link", { name: /接口文档/ })).toBeNull();
  });

  it("支持展开工具摘要、参考来源，以及触发重新生成与反馈回调", () => {
    const onRegenerate = vi.fn<() => void>();
    const onFeedbackChange = vi.fn<(type: "up" | "down") => void>();

    render(
      <AiResponse
        data={{
          content: "分析完成。",
          tools: [{ id: "t1", name: "search_docs", status: "complete", duration: "0.4s" }],
          sources: [
            {
              id: "s1",
              title: "设计规范",
              url: "https://matt-ui.dev/spec",
              snippet: "双主题对比度与发丝边框基线",
            },
            { id: "s2", title: "无效协议", url: "javascript:void(0)" },
          ],
        }}
        variant="ghost"
        onRegenerate={onRegenerate}
        onFeedbackChange={onFeedbackChange}
      />,
    );

    expect(document.querySelector('[data-slot="ai-response"]')?.getAttribute("data-variant")).toBe(
      "ghost",
    );

    fireEvent.click(screen.getByRole("button", { name: /已调用 1 项工具/ }));
    expect(screen.getByText("search_docs")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /参考来源（1）/ }));
    expect(screen.getByRole("link", { name: /设计规范/ })).toBeTruthy();
    expect(screen.getByText("双主题对比度与发丝边框基线")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "重新生成" }));
    expect(onRegenerate).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "有帮助" }));
    expect(onFeedbackChange).toHaveBeenCalledWith("up");
    expect(screen.getByRole("button", { name: "有帮助" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("在空态、加载态、流式态与错误态呈现对应反馈并支持重试", () => {
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<AiResponse labels={{ empty: "等待第一条回复" }} />);
    expect(screen.getByText("等待第一条回复")).toBeTruthy();

    rerender(<AiResponse status="loading" model="Matt AI" />);
    expect(screen.getByText("Matt AI")).toBeTruthy();
    expect(screen.getAllByText("正在构思回复…").length).toBeGreaterThan(0);

    rerender(<AiResponse data={{ content: "正在输出" }} streaming onRegenerate={() => {}} />);
    expect(screen.queryByRole("button", { name: "重新生成" })).toBeNull();

    rerender(<AiResponse status="error" error="模型连接超时" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("模型连接超时");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

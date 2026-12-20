import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiDiffReview, type AiDiffReviewData } from "../../index.js";

afterEach(cleanup);

const SAMPLE_DIFF: AiDiffReviewData = {
  fileName: "packages/tokens/shadows.css",
  summary: "补充顶部内高光与微斜切阴影",
  language: "css",
  lines: [
    { id: "d1", lineNumber: 14, type: "context", content: "  --ui-shadow-sm:" },
    { id: "d2", lineNumber: 15, type: "remove", content: "    0 1px 2px 0 rgba(0, 0, 0, 0.05);" },
    { id: "d3", lineNumber: 15, type: "add", content: "    inset 0 1px 0 0 var(--ui-specular)," },
    { id: "d4", lineNumber: 16, type: "add", content: "    inset 0 -1px 0 0 var(--ui-bevel)," },
    {
      id: "d5",
      lineNumber: 17,
      type: "context",
      content: "    0 3px 8px -2px rgba(0, 0, 0, 0.06);",
    },
  ],
};

describe("AiDiffReview", () => {
  it("支持按行勾选/取消变更并在提供 onApply 时渲染应用按钮，不自行模拟成功态", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn<(ids: string[]) => void>();
    const onReset = vi.fn<() => void>();

    const view = render(<AiDiffReview data={SAMPLE_DIFF} onApply={onApply} />);
    expect(screen.getByText("packages/tokens/shadows.css")).toBeTruthy();

    await user.click(screen.getByRole("checkbox", { name: "采纳第 16 行变更" }));
    await user.click(screen.getByRole("button", { name: /应用 2 处变更/ }));
    expect(onApply).toHaveBeenCalledWith(["d2", "d3"]);
    // 未由外部将 applied 置为 true 时，组件不自行进入已应用状态
    expect(screen.queryByText("已应用变更")).toBeNull();

    view.rerender(<AiDiffReview data={SAMPLE_DIFF} applied onReset={onReset} />);
    expect(screen.getByText("已应用变更")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新审阅" }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("未提供动作回调时不渲染对应按钮，提供 onRejectAll 时清空勾选并触发回调", async () => {
    const user = userEvent.setup();
    const onRejectAll = vi.fn<() => void>();

    const view = render(<AiDiffReview data={SAMPLE_DIFF} theme="adaptive" />);
    expect(screen.queryByRole("button", { name: /应用/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "放弃" })).toBeNull();

    view.rerender(<AiDiffReview data={SAMPLE_DIFF} theme="adaptive" onRejectAll={onRejectAll} />);
    expect(view.container.querySelector('[data-theme="adaptive"]')).toBeTruthy();
    expect(screen.getByText("补充顶部内高光与微斜切阴影")).toBeTruthy();
    expect(screen.getByText("css")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "放弃" }));
    expect(onRejectAll).toHaveBeenCalledTimes(1);
    expect(screen.getByText("已勾选 0 / 3 处变更")).toBeTruthy();
  });

  it("支持通过 adapter 转换自有接口数据、受控 selectedIds 与 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onSelectedIdsChange = vi.fn<(ids: string[]) => void>();
    interface PatchResponse {
      path: string;
      lang: string;
      hunks: { key: string; ln: number; op: "add" | "remove" | "context"; text: string }[];
    }
    const patch: PatchResponse = {
      path: "config.json",
      lang: "json",
      hunks: [
        { key: "h1", ln: 1, op: "remove", text: '  "timeout": 3000' },
        { key: "h2", ln: 1, op: "add", text: '  "timeout": 5000' },
      ],
    };
    render(
      <AiDiffReview
        data={patch}
        adapter={(src) => ({
          fileName: src.path,
          language: src.lang,
          lines: src.hunks.map((h) => ({
            id: h.key,
            lineNumber: h.ln,
            type: h.op,
            content: h.text,
          })),
        })}
        selectedIds={["h2"]}
        onSelectedIdsChange={onSelectedIdsChange}
        onApply={() => {}}
        labels={{
          selectAll: "Select all",
          apply: (n) => `Apply ${n}`,
          selectedCount: (s, t) => `${s} of ${t} selected`,
        }}
      />,
    );
    expect(screen.getByText("1 of 2 selected")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Apply 1" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Select all" }));
    expect(onSelectedIdsChange).toHaveBeenCalledWith(["h1", "h2"]);
  });

  it("缺失数据时进入空态，覆盖加载态、错误态与重试回调并保持标题可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const view = render(<AiDiffReview title="shadows.css" />);
    expect(screen.getByText("shadows.css")).toBeTruthy();
    expect(screen.getByText("暂无待审阅变更")).toBeTruthy();

    view.rerender(
      <AiDiffReview title="shadows.css" status="loading" labels={{ loading: "生成差异中" }} />,
    );
    expect(
      view.container.querySelector("[data-slot=ai-diff-review]")?.getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.getByText("生成差异中")).toBeTruthy();

    view.rerender(
      <AiDiffReview
        title="shadows.css"
        status="error"
        error="补丁解析失败"
        onRetry={onRetry}
        labels={{ retry: "重新解析" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("补丁解析失败");
    await user.click(screen.getByRole("button", { name: "重新解析" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

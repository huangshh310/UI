import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextMap } from "../../index.js";
import type { ContextMapBlock } from "../../index.js";

afterEach(cleanup);

const BEFORE: ContextMapBlock[] = [
  { id: "system", label: "系统提示", kind: "system", tokens: 20_000 },
  { id: "tools", label: "工具定义", kind: "tools", tokens: 12_000 },
  { id: "files", label: "检索文档", kind: "file", tokens: 90_000 },
  { id: "chat", label: "历史对话", kind: "chat", tokens: 60_000 },
];

const AFTER: ContextMapBlock[] = [
  { id: "system", label: "系统提示", kind: "system", tokens: 20_000 },
  { id: "tools", label: "工具定义", kind: "tools", tokens: 12_000 },
  { id: "summary", label: "对话摘要", kind: "summary", tokens: 18_000 },
  { id: "chat", label: "最近对话", kind: "chat", tokens: 20_000 },
];

describe("ContextMap", () => {
  it("渲染占用率、内容块与空闲区域", () => {
    render(<ContextMap blocks={BEFORE} limit={200_000} model="Opus 5.5" />);

    expect(screen.getByRole("region", { name: /上下文/ })).toBeTruthy();
    expect(screen.getByText("182k / 200k")).toBeTruthy();
    expect(screen.getByText("91%")).toBeTruthy();
    expect(screen.getByRole("button", { name: /检索文档/ })).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("182000");
  });

  it("选择色块更新详情并回调", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(id: string) => void>();

    render(<ContextMap blocks={BEFORE} limit={200_000} onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: /工具定义/ }));

    expect(onSelect).toHaveBeenCalledWith("tools");
    expect(screen.getByRole("button", { name: /工具定义/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("在压缩前后视图之间切换并显示节省量", async () => {
    const user = userEvent.setup();
    const onViewChange = vi.fn<(view: "before" | "after") => void>();

    render(
      <ContextMap
        blocks={AFTER}
        limit={200_000}
        compaction={{ before: BEFORE, after: AFTER }}
        onViewChange={onViewChange}
      />,
    );
    expect(screen.getByText("70k / 200k")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "合并前" }));
    expect(onViewChange).toHaveBeenCalledWith("before");
    // 用量数字滚动补间，最终到达合并前的占用量
    expect(await screen.findByText("182k / 200k", {}, { timeout: 2500 })).toBeTruthy();
    expect(screen.getByText("已节省 112k")).toBeTruthy();
  });

  it("按类别渲染图例与嵌套子块", () => {
    const blocks: ContextMapBlock[] = [
      { id: "system", label: "系统提示", kind: "system", tokens: 20_000 },
      {
        id: "files",
        label: "检索文档",
        kind: "file",
        tokens: 90_000,
        children: [
          { id: "f1", label: "checkout.ts", kind: "file", tokens: 40_000 },
          { id: "f2", label: "payment.ts", kind: "file", tokens: 50_000 },
        ],
      },
    ];
    render(<ContextMap blocks={blocks} limit={200_000} />);

    // 图例包含出现过的类别
    expect(screen.getAllByText("文件").length).toBeGreaterThan(0);
    // 嵌套子块渲染在父 tile 内部
    expect(screen.getByText("checkout.ts")).toBeTruthy();
    expect(screen.getByText("payment.ts")).toBeTruthy();
  });

  it("压缩过渡中的块带闪烁标记", () => {
    render(
      <ContextMap
        blocks={[{ id: "chat", label: "早期对话", kind: "chat", tokens: 60_000, compacting: true }]}
        limit={200_000}
      />,
    );
    const tile = screen.getByRole("button", { name: /早期对话/ });
    expect(tile.getAttribute("data-compacting")).not.toBeNull();
    expect(tile.className).toContain("animate-pulse");
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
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
    const selected: string[] = [];
    render(<ContextMap blocks={BEFORE} limit={200_000} onSelect={(id) => selected.push(id)} />);
    expect(screen.queryByRole("button", { pressed: true })).toBeNull();
    await user.click(screen.getByRole("button", { name: /工具定义/ }));

    expect(selected).toEqual(["tools"]);
    expect(await screen.findByRole("dialog", { name: "工具定义" })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: /工具定义/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("在压缩前后视图之间切换并显示节省量", async () => {
    const user = userEvent.setup();
    const views: string[] = [];

    render(
      <ContextMap
        blocks={AFTER}
        limit={200_000}
        compaction={{ before: BEFORE, after: AFTER }}
        onViewChange={(view) => views.push(view)}
      />,
    );
    expect(screen.getByText("70k / 200k")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "合并前" }));
    expect(views).toEqual(["before"]);
    // 用量数字滚动补间，最终到达合并前的占用量
    expect(await screen.findByText("182k / 200k", {}, { timeout: 2500 })).toBeTruthy();
    expect(screen.getByText("已节省 112k")).toBeTruthy();
  });

  it("嵌套文件即使在小色块中隐藏也可通过详情查看", async () => {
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

    expect(screen.getByText("checkout.ts")).toBeTruthy();
    expect(screen.getByText("payment.ts")).toBeTruthy();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /检索文档/ }));
    const preview = await screen.findByRole("dialog", { name: "检索文档" });
    expect(preview.textContent).toContain("checkout.ts");
    expect(preview.textContent).toContain("payment.ts");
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

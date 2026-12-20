import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextMap } from "../../index.js";
import type { ContextMapBlock, ContextMapData } from "../../index.js";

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
    render(<ContextMap data={{ blocks: BEFORE, limit: 200_000, model: "Opus 5.5" }} />);

    expect(screen.getByRole("region", { name: /上下文/ })).toBeTruthy();
    expect(screen.getByText("182k / 200k")).toBeTruthy();
    expect(screen.getByText("91%")).toBeTruthy();
    expect(screen.getByRole("button", { name: /检索文档/ })).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("182000");
  });

  it("选择色块更新详情并回调 onSelect 与 onSelectedIdChange", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(id: string, block?: ContextMapBlock) => void>();
    const onSelectedIdChange = vi.fn<(id: string | undefined) => void>();
    render(
      <ContextMap
        data={{ blocks: BEFORE, limit: 200_000 }}
        onSelect={onSelect}
        onSelectedIdChange={onSelectedIdChange}
      />,
    );
    expect(screen.queryByRole("button", { pressed: true })).toBeNull();
    await user.click(screen.getByRole("button", { name: /工具定义/ }));

    expect(onSelect).toHaveBeenCalledWith("tools", BEFORE[1]);
    expect(onSelectedIdChange).toHaveBeenCalledWith("tools");
    expect(await screen.findByRole("dialog", { name: "工具定义" })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: /工具定义/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("在压缩前后视图之间切换并显示节省量，支持受控 selectedId", async () => {
    const user = userEvent.setup();
    const onViewChange = vi.fn<(view: "before" | "after") => void>();

    render(
      <ContextMap
        data={{ blocks: AFTER, limit: 200_000, compaction: { before: BEFORE, after: AFTER } }}
        selectedId="summary"
        onViewChange={onViewChange}
      />,
    );
    expect(screen.getByText("70k / 200k")).toBeTruthy();
    expect(screen.getByRole("button", { name: /对话摘要/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );

    await user.click(screen.getByRole("button", { name: "合并前" }));
    expect(onViewChange).toHaveBeenCalledWith("before");
    expect(screen.getByText("182k / 200k")).toBeTruthy();
    expect(screen.getByText("已节省 112k")).toBeTruthy();
  });

  it("嵌套文件与压缩过渡中的块正常渲染", async () => {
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
      { id: "chat", label: "早期对话", kind: "chat", tokens: 60_000, compacting: true },
    ];
    render(<ContextMap data={{ blocks, limit: 200_000 }} />);

    expect(screen.getByText("checkout.ts")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /早期对话/ }).getAttribute("data-compacting"),
    ).not.toBeNull();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /检索文档/ }));
    const preview = await screen.findByRole("dialog", { name: "检索文档" });
    expect(preview.textContent).toContain("checkout.ts");
    expect(preview.textContent).toContain("payment.ts");
  });

  it("支持 adapter、formatValue、labels 覆盖与 loading / empty / error 状态及 onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    interface ApiMap {
      windowSize: number;
      engine: string;
      slices: { key: string; title: string; kind: ContextMapBlock["kind"]; used: number }[];
    }
    const raw: ApiMap = {
      windowSize: 100_000,
      engine: "Atlas Pro",
      slices: [{ key: "sys", title: "System", kind: "system", used: 25_000 }],
    };

    const { rerender } = render(
      <ContextMap
        title="Context Map"
        data={raw}
        adapter={(src: ApiMap): ContextMapData => ({
          limit: src.windowSize,
          model: src.engine,
          blocks: src.slices.map((s) => ({
            id: s.key,
            label: s.title,
            kind: s.kind,
            tokens: s.used,
          })),
        })}
        formatValue={(v) => `${Math.round(v / 1000)}K`}
        labels={{ freeLabel: "Free", freeKind: "Available" }}
      />,
    );

    expect(screen.getByText("25K / 100K")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Free 75K/ })).toBeTruthy();

    rerender(
      <ContextMap title="Context Map" status="loading" labels={{ loading: "计算布局中" }} />,
    );
    expect(screen.getByText("Context Map")).toBeTruthy();
    expect(screen.getByText("计算布局中")).toBeTruthy();

    rerender(<ContextMap title="Context Map" labels={{ empty: "暂无占用块" }} />);
    expect(screen.getByText("暂无占用块")).toBeTruthy();

    rerender(
      <ContextMap
        title="Context Map"
        status="error"
        error="无法获取上下文树图数据"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("无法获取上下文树图数据");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

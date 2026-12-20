import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextCompaction, type ContextCompactionData, type ContextEntry } from "../../index.js";

const ENTRIES: ContextEntry[] = [
  { id: "sys", kind: "system", label: "System prompt", tokens: 200 },
  { id: "tools", kind: "tools", label: "Tools", tokens: 800, apps: [{ name: "Terminal" }] },
  { id: "file", kind: "file", label: "cart.ts", tokens: 7000 },
];

const formatEn = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const fmt = (n: number) => formatEn.format(n);

afterEach(cleanup);

describe("ContextCompaction", () => {
  it("按窗口计算用量，超限时保留实际读数，余量不会变负", () => {
    const { rerender } = render(
      <ContextCompaction data={{ entries: ENTRIES, limit: 10_000 }} formatValue={fmt} />,
    );
    expect(screen.getByRole("meter").getAttribute("aria-valuetext")).toBe("8K of 10K tokens");
    expect(screen.getByText("2K left · compacts at 8K")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();

    rerender(
      <ContextCompaction
        data={{ entries: ENTRIES, limit: 5000 }}
        threshold={0.6}
        formatValue={fmt}
      />,
    );
    expect(screen.getByRole<HTMLMeterElement>("meter").value).toBe(5000);
    expect(screen.getByText("0 left · compacts at 3K")).toBeTruthy();
    expect(screen.getByText("160%")).toBeTruthy();
  });

  it("手动请求回调传递条目，压缩期间禁止重复提交，完成后播报实际替换条目", async () => {
    const user = userEvent.setup();
    const onCompact = vi.fn<(entries: readonly ContextEntry[]) => void>();
    const { rerender } = render(
      <ContextCompaction
        data={{ entries: ENTRIES, limit: 10_000 }}
        onCompact={onCompact}
        formatValue={fmt}
      />,
    );
    const button = screen.getByRole("button", { name: "Compact now" });
    await user.click(button);
    expect(onCompact).toHaveBeenCalledWith(ENTRIES);

    rerender(
      <ContextCompaction
        data={{ entries: ENTRIES, limit: 10_000, compacting: ["tools", "file"] }}
        onCompact={onCompact}
        formatValue={fmt}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("Compacting 2");
    await user.click(button);
    expect(onCompact).toHaveBeenCalledTimes(1);

    const summary: ContextEntry = {
      id: "summary",
      kind: "summary",
      label: "Reviewed cart",
      tokens: 500,
      replaces: ENTRIES.slice(1),
    };
    rerender(
      <ContextCompaction
        data={{ entries: [ENTRIES[0]!, summary], limit: 10_000 }}
        onCompact={onCompact}
        formatValue={fmt}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("2 entries");
    expect(screen.getByRole("status").textContent).toContain("7.8K → 500");

    await user.click(screen.getByRole("option", { name: /Reviewed cart/ }));
    const preview = within(await screen.findByRole("tooltip"));
    expect(preview.getByText("cart.ts")).toBeTruthy();
    expect(preview.getByText("7K")).toBeTruthy();
  });

  it("支持键盘浏览、受控 pinnedEntryId 与 onEntrySelect 回调", async () => {
    const user = userEvent.setup();
    const onPinnedEntryChange = vi.fn<(id: string | undefined) => void>();
    const onEntrySelect = vi.fn<(entry: ContextEntry) => void>();
    render(
      <ContextCompaction
        data={{ entries: ENTRIES, limit: 10_000 }}
        onCompact={vi.fn<(entries: readonly ContextEntry[]) => void>()}
        onPinnedEntryChange={onPinnedEntryChange}
        onEntrySelect={onEntrySelect}
      />,
    );
    await user.tab();
    const list = screen.getByRole("listbox");
    expect(document.activeElement).toBe(list);
    await user.keyboard("{ArrowDown}");
    expect((await screen.findByRole("tooltip")).textContent).toContain("Terminal");
    await user.keyboard("{Enter}");
    expect(onPinnedEntryChange).toHaveBeenCalledWith("tools");
    expect(onEntrySelect).toHaveBeenCalledWith(ENTRIES[1]);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
    await user.keyboard("{End}");
    expect(list.getAttribute("aria-activedescendant")).toBe(
      screen.getByRole("option", { name: /cart.ts/ }).id,
    );
    await user.keyboard("{Home}");
    expect(list.getAttribute("aria-activedescendant")).toBe(
      screen.getByRole("option", { name: /System prompt/ }).id,
    );
  });

  it("支持 adapter 转换、labels 覆盖与 loading / empty / error 状态及 onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    interface TraceWindow {
      cap: number;
      modelId: string;
      items: { key: string; name: string; count: number }[];
    }
    const raw: TraceWindow = {
      cap: 50_000,
      modelId: "atlas-4",
      items: [{ key: "u1", name: "排查订单金额偏差", count: 5000 }],
    };

    const { rerender } = render(
      <ContextCompaction
        title="上下文追踪"
        data={raw}
        adapter={(src: TraceWindow): ContextCompactionData => ({
          limit: src.cap,
          model: src.modelId,
          entries: src.items.map((item) => ({
            id: item.key,
            kind: "user",
            label: item.name,
            tokens: item.count,
          })),
        })}
        labels={{ compactNow: "立即压缩" }}
        onCompact={vi.fn<(entries: readonly ContextEntry[]) => void>()}
      />,
    );

    expect(screen.getByText("上下文追踪")).toBeTruthy();
    expect(screen.getByText("atlas-4")).toBeTruthy();
    expect(screen.getByRole("button", { name: "立即压缩" })).toBeTruthy();

    rerender(
      <ContextCompaction title="上下文追踪" status="loading" labels={{ loading: "读取记录中" }} />,
    );
    expect(screen.getByText("上下文追踪")).toBeTruthy();
    expect(screen.getByText("读取记录中")).toBeTruthy();

    rerender(<ContextCompaction title="上下文追踪" labels={{ empty: "暂无上下文记录" }} />);
    expect(screen.getByText("暂无上下文记录")).toBeTruthy();

    rerender(
      <ContextCompaction
        title="上下文追踪"
        status="error"
        error="无法加载上下文明细"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("无法加载上下文明细");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

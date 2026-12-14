import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextCompaction, type ContextEntry } from "../../index.js";

const entries: ContextEntry[] = [
  { id: "sys", kind: "system", label: "System prompt", tokens: 200 },
  { id: "tools", kind: "tools", label: "Tools", tokens: 800, apps: [{ name: "Terminal" }] },
  { id: "file", kind: "file", label: "cart.ts", tokens: 7000 },
];

afterEach(cleanup);

describe("ContextCompaction", () => {
  it("按窗口计算用量，超限时保留实际读数，余量不会变负", () => {
    const { rerender } = render(<ContextCompaction entries={entries} limit={10000} />);
    expect(screen.getByRole("meter").getAttribute("aria-valuetext")).toBe("8K of 10K tokens");
    expect(screen.getByText("2K left · compacts at 8K")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<ContextCompaction entries={entries} limit={5000} threshold={0.6} />);
    expect(screen.getByRole<HTMLMeterElement>("meter").value).toBe(5000);
    expect(screen.getByText("0 left · compacts at 3K")).toBeTruthy();
    expect(screen.getByText("160%")).toBeTruthy();
  });

  it("手动请求只触发一次，压缩期间禁止重复提交，完成后播报实际替换的条目", async () => {
    const user = userEvent.setup();
    const props = { limit: 10000, onCompact: vi.fn<() => void>() };
    const { rerender } = render(<ContextCompaction {...props} entries={entries} />);
    const button = screen.getByRole("button", { name: "Compact now" });
    await user.click(button);
    rerender(<ContextCompaction {...props} entries={entries} compacting={["tools", "file"]} />);
    expect(screen.getByRole("status").textContent).toContain("Compacting 2");
    await user.click(button);
    expect(props.onCompact).toHaveBeenCalledTimes(1);
    const summary: ContextEntry = {
      id: "summary",
      kind: "summary",
      label: "Reviewed cart",
      tokens: 500,
      replaces: entries.slice(1),
    };
    rerender(<ContextCompaction {...props} entries={[entries[0]!, summary]} />);
    expect(screen.getByRole("status").textContent).toContain("2 entries");
    expect(screen.getByRole("status").textContent).toContain("7.8K → 500");
    await user.click(screen.getByRole("option", { name: /Reviewed cart/ }));
    const preview = within(await screen.findByRole("tooltip"));
    expect(preview.getByText("cart.ts")).toBeTruthy();
    expect(preview.getByText("7K")).toBeTruthy();
  });

  it("列表只占一个 Tab 位置，方向键预览，固定后可用 Escape 收起", async () => {
    const user = userEvent.setup();
    render(<ContextCompaction entries={entries} limit={10000} onCompact={vi.fn<() => void>()} />);
    await user.tab();
    const list = screen.getByRole("listbox");
    expect(document.activeElement).toBe(list);
    await user.keyboard("{ArrowDown}");
    expect((await screen.findByRole("tooltip")).textContent).toContain("Terminal");
    await user.keyboard("{Enter}{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
    await user.keyboard("{End}");
    expect(list.getAttribute("aria-activedescendant")).toBe(
      screen.getByRole("option", { name: /cart.ts/ }).id,
    );
    await user.keyboard("{Home}");
    expect(list.getAttribute("aria-activedescendant")).toBe(
      screen.getByRole("option", { name: /System prompt/ }).id,
    );
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Compact now" }));
  });
});

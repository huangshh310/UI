/** DateRangePicker 行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import {
  DateRangePicker,
  computeCompareRange,
  type DateRange,
  type DateRangeCompareMode,
} from "../../index.js";

afterEach(cleanup);

const FIXED_TODAY = new Date(2026, 11, 25);

interface ChangeRecord {
  range: DateRange;
  compareRange: DateRange | null;
  compareMode: DateRangeCompareMode;
}

describe("DateRangePicker", () => {
  it("默认展开展示最近 30 天，切换预设仅更新草稿，点应用后提交并关闭", async () => {
    const user = userEvent.setup();
    const calls: ChangeRecord[] = [];
    render(
      <DateRangePicker
        defaultOpen
        today={FIXED_TODAY}
        onChange={(range, compareRange, compareMode) => {
          calls.push({ range, compareRange, compareMode });
        }}
      />,
    );

    const trigger = screen.getByRole("button", { name: /2026年11月26日 – 12月25日/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const dialog = screen.getByRole("dialog", { name: "选择日期范围" });
    expect(within(dialog).getByText("共 30 天")).toBeTruthy();

    await user.click(within(dialog).getByRole("button", { name: "最近 7 天" }));
    expect(calls).toHaveLength(0);
    expect(within(dialog).getByText("2026年12月19日 – 12月25日")).toBeTruthy();
    expect(within(dialog).getByText("共 7 天")).toBeTruthy();

    await user.click(within(dialog).getByRole("button", { name: "应用" }));
    expect(calls).toHaveLength(1);
    expect(calls[0]?.range.start.getDate()).toBe(19);
    expect(calls[0]?.range.end.getDate()).toBe(25);
    expect(calls[0]?.compareRange).toBeNull();
    expect(calls[0]?.compareMode).toBe("off");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: /2026年12月19日 – 12月25日/ })).toBeTruthy();
  });

  it("支持两次点击自定义区间与悬停预览，点取消丢弃草稿", async () => {
    const user = userEvent.setup();
    const calls: ChangeRecord[] = [];
    render(
      <DateRangePicker
        defaultOpen
        today={FIXED_TODAY}
        onChange={(range, compareRange, compareMode) => {
          calls.push({ range, compareRange, compareMode });
        }}
      />,
    );

    const dialog = screen.getByRole("dialog", { name: "选择日期范围" });
    const applyBtn = within(dialog).getByRole("button", { name: "应用" });

    await user.click(within(dialog).getByRole("button", { name: "2026年12月10日" }));
    expect(applyBtn).toHaveProperty("disabled", true);
    expect(within(dialog).getByText("2026年12月10日 – 请选择结束日期")).toBeTruthy();
    expect(within(dialog).getByText("1 天")).toBeTruthy();

    const dec15 = within(dialog).getByRole("button", { name: "2026年12月15日" });
    await user.hover(dec15);
    expect(
      within(dialog)
        .getByRole("button", { name: "2026年12月12日" })
        .getAttribute("data-in-preview"),
    ).toBe("true");

    await user.click(dec15);
    expect(applyBtn).toHaveProperty("disabled", false);
    expect(within(dialog).getByText("2026年12月10日 – 12月15日")).toBeTruthy();
    expect(within(dialog).getByText("自定义").getAttribute("data-active")).toBe("true");

    await user.click(within(dialog).getByRole("button", { name: "取消" }));
    expect(calls).toHaveLength(0);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: /2026年11月26日 – 12月25日/ })).toBeTruthy();
  });

  it("支持上一周期与去年同期对比计算，并处理闰年 2 月 29 日回退", async () => {
    const user = userEvent.setup();
    const calls: ChangeRecord[] = [];
    render(
      <DateRangePicker
        defaultOpen
        today={FIXED_TODAY}
        onChange={(range, compareRange, compareMode) => {
          calls.push({ range, compareRange, compareMode });
        }}
      />,
    );

    const dialog = screen.getByRole("dialog", { name: "选择日期范围" });
    await user.click(within(dialog).getByRole("button", { name: "上一周期" }));
    expect(within(dialog).getByText("对比 2026年10月27日 – 11月25日")).toBeTruthy();

    await user.click(within(dialog).getByRole("button", { name: "去年同期" }));
    expect(within(dialog).getByText("对比 2025年11月26日 – 12月25日")).toBeTruthy();

    await user.click(within(dialog).getByRole("button", { name: "应用" }));
    expect(calls).toHaveLength(1);
    expect(calls[0]?.compareMode).toBe("year");
    expect(calls[0]?.compareRange?.start.getFullYear()).toBe(2025);
    expect(screen.getByRole("button", { name: /对比 2025年11月26日 – 12月25日/ })).toBeTruthy();

    const leapCompare = computeCompareRange(
      { start: new Date(2024, 1, 29), end: new Date(2024, 1, 29) },
      "year",
    );
    expect(leapCompare?.start.getFullYear()).toBe(2023);
    expect(leapCompare?.start.getMonth()).toBe(1);
    expect(leapCompare?.start.getDate()).toBe(28);
  });

  it("支持方向键与 PageUp 翻月导航，Escape 关闭并归还焦点至触发器", async () => {
    const user = userEvent.setup();
    render(<DateRangePicker defaultOpen today={FIXED_TODAY} />);

    const trigger = screen.getByRole("button", { name: /2026年11月26日 – 12月25日/ });
    const dialog = screen.getByRole("dialog", { name: "选择日期范围" });
    const dec10 = within(dialog).getByRole("button", { name: "2026年12月10日" });
    dec10.focus();

    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement?.getAttribute("data-date")).toBe("2026-12-09");

    await user.keyboard("{ArrowUp}");
    expect(document.activeElement?.getAttribute("data-date")).toBe("2026-12-02");

    await user.keyboard("{PageUp}{PageUp}");
    expect(document.activeElement?.getAttribute("data-date")).toBe("2026-10-02");
    expect(within(dialog).getByText("2026年10月")).toBeTruthy();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("超出 max（默认 today）的未来日期禁用且不可选中", async () => {
    const user = userEvent.setup();
    render(<DateRangePicker defaultOpen today={FIXED_TODAY} />);

    const dialog = screen.getByRole("dialog", { name: "选择日期范围" });
    const dec26 = within(dialog).getByRole("button", { name: "2026年12月26日" });
    expect(dec26).toHaveProperty("disabled", true);
    await user.click(dec26);
    expect(within(dialog).queryByText(/请选择结束日期/)).toBeNull();
  });
});

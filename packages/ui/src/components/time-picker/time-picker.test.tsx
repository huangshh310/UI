/**
 * TimePicker 行为规约：值格式化（12/24h/秒）、步长吸附、min/max 与禁用谓词、
 * 受控/非受控回调、表单隐藏 input、清空与 Now、可输入解析与非法回退。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { TimePicker } from "../../index.js";

afterEach(cleanup);

const typeAndCommit = async (
  user: ReturnType<typeof userEvent.setup>,
  input: HTMLElement,
  text: string,
) => {
  await user.clear(input);
  await user.type(input, text);
  await user.keyboard("{Enter}");
};

describe("TimePicker", () => {
  it("按 24 小时制格式化展示输入值，支持秒精度", () => {
    render(<TimePicker label="开始时间" defaultValue="14:05" />);
    expect((screen.getByRole("combobox") as HTMLInputElement).value).toBe("14:05");

    cleanup();

    render(<TimePicker label="精确时间" defaultValue="14:05:30" granularity="second" />);
    expect((screen.getByRole("combobox") as HTMLInputElement).value).toContain("14:05:30");
  });

  it("12 小时制展示为上午/下午但存储仍为 24h", async () => {
    const user = userEvent.setup();
    render(
      <form data-testid="form">
        <TimePicker
          label="提醒时间"
          name="remind"
          defaultValue="14:30"
          hourCycle={12}
          locale="zh-CN"
        />
      </form>,
    );
    const input = screen.getByRole("combobox") as HTMLInputElement;
    expect(input.value).toContain("下午");

    const hidden = document.querySelector<HTMLInputElement>('input[type="hidden"][name="remind"]');
    expect(hidden?.value).toBe("14:30");

    await user.clear(input);
    await user.type(input, "9:00");
    await user.keyboard("{Enter}");
    expect(hidden?.value).toBe("09:00");
  });

  it("输入数字自动解析并在 Enter 时吸附到分钟步长", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(<TimePicker label="会议时间" step={15} onValueChange={onValueChange} />);

    const input = screen.getByRole("combobox");
    await typeAndCommit(user, input, "938");
    expect(onValueChange).toHaveBeenLastCalledWith("09:45");
    expect((input as HTMLInputElement).value).toBe("09:45");

    await typeAndCommit(user, input, "14:23");
    expect(onValueChange).toHaveBeenLastCalledWith("14:30");
  });

  it("非法输入回退并展示错误提示", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(<TimePicker label="开始时间" defaultValue="10:00" onValueChange={onValueChange} />);

    const input = screen.getByRole("combobox");
    await typeAndCommit(user, input, "99:99");
    expect(screen.getByRole("alert").textContent).toContain("无法识别");
    expect(onValueChange).not.toHaveBeenCalledWith("99:99");
    expect(input.getAttribute("aria-invalid")).toBe("true");

    await typeAndCommit(user, input, "10:10");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("min/max 与禁用谓词拦截输入并灰化滚动列选项", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(
      <TimePicker
        label="预约时间"
        min="09:00"
        max="18:00"
        step={5}
        isTimeUnavailable={(time) => time === "12:00" || time === "12:30"}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole("combobox");
    await typeAndCommit(user, input, "8:00");
    expect(screen.getByRole("alert").textContent).toContain("不在可选范围");
    expect(onValueChange).not.toHaveBeenCalledWith("08:00");

    await user.click(input);
    const minuteColumn = document.querySelector('[data-column="minute"]') as HTMLElement;
    expect(minuteColumn).toBeTruthy();
    const disabledOptions = minuteColumn.querySelectorAll('[data-disabled="true"]');
    expect(disabledOptions.length).toBe(0);

    const hourColumn = document.querySelector('[data-column="hour"]') as HTMLElement;
    const disabledHours = [...hourColumn.querySelectorAll("[data-disabled]")].map((el) =>
      el.textContent?.trim(),
    );
    expect(disabledHours).toContain("08");
    expect(disabledHours).toContain("19");
    // 落在午餐禁用时段的分钟项被灰化：选 12 点后 12:00/12:30 不可用
    const hour12 = [...hourColumn.querySelectorAll("button")].find(
      (el) => el.textContent?.trim() === "12",
    );
    await user.click(hour12 as HTMLElement);
    const disabledMinutes = [...minuteColumn.querySelectorAll("[data-disabled]")].map((el) =>
      el.textContent?.trim(),
    );
    expect(disabledMinutes).toContain("00");
    expect(disabledMinutes).toContain("30");
  });

  it("点击滚动列选项提交组合时间", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(
      <TimePicker label="开始时间" step={5} defaultValue="10:00" onValueChange={onValueChange} />,
    );

    const input = screen.getByRole("combobox");
    await user.click(input);
    const minuteColumn = document.querySelector('[data-column="minute"]') as HTMLElement;
    expect(minuteColumn).toBeTruthy();
    const option25 = [...minuteColumn.querySelectorAll("button")].find(
      (el) => el.textContent?.trim() === "25",
    );
    await user.click(option25 as HTMLElement);
    expect(onValueChange).toHaveBeenLastCalledWith("10:25");
    expect((input as HTMLInputElement).value).toBe("10:25");
  });

  it("受控值由外部驱动，非受控内部更新", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string | null) => void>();

    const Controlled = () => {
      const [value, setValue] = useState<string | null>("08:00");
      return (
        <TimePicker
          label="受控时间"
          value={value}
          onValueChange={(next) => {
            onValueChange(next);
            setValue(next);
          }}
        />
      );
    };
    render(<Controlled />);

    const input = screen.getByRole("combobox") as HTMLInputElement;
    expect(input.value).toBe("08:00");
    await typeAndCommit(user, input, "18:30");
    expect(onValueChange).toHaveBeenLastCalledWith("18:30");
    expect(input.value).toBe("18:30");
  });

  it("清空按钮重置为空值，Now 提交吸附后的当前时间", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(
      <TimePicker
        label="出发时间"
        defaultValue="10:00"
        showNow
        step={5}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "清空时间" }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect((screen.getByRole("combobox") as HTMLInputElement).value).toBe("");

    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.click(await screen.findByRole("button", { name: "现在" }));
    const last = onValueChange.mock.calls.at(-1)?.[0];
    expect(last).toMatch(/^\d{2}:\d{2}$/);
    const minute = Number((last as string).split(":")[1]);
    expect(minute % 5).toBe(0);
  });

  it("清空输入框后提交视为清空值", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(<TimePicker label="结束时间" defaultValue="10:00" onValueChange={onValueChange} />);

    const input = screen.getByRole("combobox");
    await user.clear(input);
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("labels 覆盖底栏、清空与错误文案，formatValue 覆盖展示格式", async () => {
    const user = userEvent.setup();
    render(
      <TimePicker
        label="Start"
        defaultValue="09:30"
        showNow
        formatValue={(value) => `at ${value}`}
        labels={{ now: "Now", done: "Done", clear: "Clear time", invalidFormat: "Bad time" }}
      />,
    );
    const input = screen.getByRole("combobox") as HTMLInputElement;
    expect(input.value).toBe("at 09:30");
    expect(screen.getByRole("button", { name: "Clear time" })).toBeTruthy();

    await user.click(input);
    expect(await screen.findByRole("button", { name: "Now" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Done" })).toBeTruthy();

    await typeAndCommit(user, input, "abc");
    expect(screen.getByRole("alert").textContent).toBe("Bad time");
  });

  it("浮层打开状态支持受控并回调 onOpenChange", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { rerender } = render(
      <TimePicker label="受控" open={false} showNow onOpenChange={onOpenChange} />,
    );
    await user.click(screen.getByRole("combobox"));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("button", { name: "现在" })).toBeNull();

    rerender(<TimePicker label="受控" open showNow onOpenChange={onOpenChange} />);
    expect(await screen.findByRole("button", { name: "现在" })).toBeTruthy();
    expect(screen.getByRole("combobox").getAttribute("aria-expanded")).toBe("true");
  });
});

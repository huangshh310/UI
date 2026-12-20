import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { RunWindow } from "../../index.js";
import { clampWindow, formatMinutes, shiftWindow } from "./run-window.model.js";

afterEach(cleanup);

const AGENT = { id: "indexer", name: "索引代理" };

it("正确钳制、平移窗口时间并格式化跨午夜分钟数", () => {
  expect(formatMinutes(540)).toBe("09:00");
  expect(formatMinutes(1500)).toBe("01:00");
  expect(clampWindow([510, 690], 500, 505, 5)).toEqual([510, 520]);
  expect(shiftWindow([510, 690], 540, 600, 15, 5)).toEqual([555, 615]);
});

it("受控模式下键盘平移、缩放把手只回调新值，动作按钮触发 onAction", async () => {
  const user = userEvent.setup();
  const onValueChange = vi.fn<(value: [number, number]) => void>();
  const onAction = vi.fn<() => void>();
  render(
    <RunWindow
      title="夜间索引重建"
      label="重建搜索索引"
      agent={AGENT}
      range={[510, 690]}
      value={[540, 600]}
      now={555}
      onValueChange={onValueChange}
      onAction={onAction}
    />,
  );

  expect(screen.getByText("运行中 · 剩余 45 分钟")).toBeTruthy();

  const moveBtn = screen.getByRole("button", { name: /运行窗口 09:00 至 10:00/ });
  moveBtn.focus();
  await user.keyboard("{ArrowRight}");
  expect(onValueChange).toHaveBeenLastCalledWith([545, 605]);
  expect(screen.getByRole("button", { name: /运行窗口 09:00 至 10:00/ })).toBeTruthy();

  const endGrip = screen.getByRole("button", { name: /调整结束时间，当前 10:00/ });
  endGrip.focus();
  await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
  expect(onValueChange).toHaveBeenLastCalledWith([540, 630]);

  await user.click(screen.getByRole("button", { name: "查看" }));
  expect(onAction).toHaveBeenCalledTimes(1);
});

it("非受控模式从 defaultValue 起步并自行更新窗口", async () => {
  const user = userEvent.setup();
  render(<RunWindow agent={AGENT} range={[510, 690]} defaultValue={[540, 600]} now={500} />);
  const moveBtn = screen.getByRole("button", { name: /运行窗口 09:00 至 10:00/ });
  moveBtn.focus();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("button", { name: /运行窗口 09:05 至 10:05/ })).toBeTruthy();
});

it("只读与禁用时不可调整，错误提示以 alert 播报", () => {
  const { rerender } = render(
    <RunWindow agent={AGENT} range={[510, 690]} defaultValue={[540, 600]} now={500} readOnly />,
  );
  expect(screen.queryByRole("button", { name: /调整结束时间/ })).toBeNull();
  rerender(
    <RunWindow
      agent={AGENT}
      range={[510, 690]}
      defaultValue={[540, 600]}
      now={500}
      disabled
      error="窗口与维护时段冲突"
    />,
  );
  const block = screen.getByRole("button", { name: /运行窗口/ });
  expect(block.hasAttribute("disabled")).toBe(true);
  expect(block.getAttribute("data-invalid")).toBe("true");
  expect(screen.getByRole("alert").textContent).toBe("窗口与维护时段冲突");
});

it("文案与时间格式可经 labels、formatTime、formatSpan 覆盖", () => {
  render(
    <RunWindow
      agent={AGENT}
      range={[510, 690]}
      value={[540, 600]}
      now={500}
      formatTime={(m) => `${Math.floor(m / 60)}h`}
      formatSpan={(m) => `${m}min`}
      labels={{ title: "Run window", task: "Reindex", startsIn: (span) => `Starts in ${span}` }}
    />,
  );
  expect(screen.getByText("Run window")).toBeTruthy();
  expect(screen.getByText("Reindex")).toBeTruthy();
  expect(screen.getByText("Starts in 40min")).toBeTruthy();
  expect(screen.getByRole("button", { name: /调整开始时间，当前 9h/ })).toBeTruthy();
});

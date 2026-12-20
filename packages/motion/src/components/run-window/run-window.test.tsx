import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { RunWindow } from "../../index.js";
import { clampWindow, formatMinutes, shiftWindow } from "./run-window.model.js";

afterEach(cleanup);

it("正确钳制、平移窗口时间并格式化跨午夜分钟数", () => {
  expect(formatMinutes(540)).toBe("09:00");
  expect(formatMinutes(1500)).toBe("01:00");
  expect(clampWindow([510, 690], 500, 505, 5)).toEqual([510, 520]);
  expect(shiftWindow([510, 690], 540, 600, 15, 5)).toEqual([555, 615]);
});

it("支持键盘平移窗口、缩放起止把手及动作按钮回调", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn<(s: number, e: number) => void>();
  const onAction = vi.fn<() => void>();
  render(
    <RunWindow
      title="夜间索引重建"
      label="重建搜索索引"
      agent={{ id: "indexer", name: "索引代理" }}
      range={[510, 690]}
      start={540}
      end={600}
      now={555}
      onChange={onChange}
      onAction={onAction}
    />,
  );

  expect(screen.getByText("运行中 · 剩余 45 分钟")).toBeTruthy();

  const moveBtn = screen.getByRole("button", { name: /运行窗口 09:00 至 10:00/ });
  moveBtn.focus();
  await user.keyboard("{ArrowRight}");
  expect(onChange).toHaveBeenCalledWith(545, 605);

  const endGrip = screen.getByRole("button", { name: /调整结束时间，当前 10:00/ });
  endGrip.focus();
  await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
  expect(onChange).toHaveBeenCalledWith(540, 630);

  await user.click(screen.getByRole("button", { name: "查看" }));
  expect(onAction).toHaveBeenCalledTimes(1);
});

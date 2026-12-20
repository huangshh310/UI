/**
 * AdventDoors 的行为规约。测试接缝：@matt-ui/ui 的 catalog 公开子入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AdventDoors, type AdventDoorItem } from "../../ux-exports/index.js";

afterEach(cleanup);

const DOORS: AdventDoorItem[] = [
  { day: 1, label: "热可可" },
  { day: 2, label: "贴纸" },
  { day: 3, label: "手套" },
];

describe("AdventDoors", () => {
  it("渲染使用者提供的门，到期的门可开启并回调", async () => {
    const user = userEvent.setup();
    const openedDoors: string[] = [];
    const changes: number[][] = [];
    render(
      <AdventDoors
        title="十二月"
        data={DOORS}
        today={2}
        onOpen={(door) => openedDoors.push(door.label)}
        onOpenedChange={(days) => changes.push(days)}
      />,
    );
    expect(screen.getByText("还有 2 扇门可开")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "第 1 扇门，可以打开" }));
    expect(screen.getByRole("button", { name: "第 1 扇门，已打开" })).toBeTruthy();
    expect(screen.getByText("还有 1 扇门可开")).toBeTruthy();
    expect(openedDoors).toEqual(["热可可"]);
    expect(changes).toEqual([[1]]);
  });

  it("未到日期的门不开启，回调剩余天数并提示", async () => {
    const user = userEvent.setup();
    const locked: [number, number][] = [];
    render(
      <AdventDoors
        title="十二月"
        data={DOORS}
        today={1}
        onLockedClick={(door, daysLeft) => locked.push([door.day, daysLeft])}
      />,
    );
    await user.click(screen.getByRole("button", { name: "第 3 扇门，未到日期" }));
    expect(locked).toEqual([[3, 2]]);
    expect(screen.getByText("还没到时间 · 再等 2 天")).toBeTruthy();
  });

  it("受控模式以 opened 为准，文案可经 labels 覆盖", async () => {
    const user = userEvent.setup();
    const changes: number[][] = [];
    render(
      <AdventDoors
        title="December"
        data={DOORS}
        opened={[2]}
        onOpenedChange={(days) => changes.push(days)}
        labels={{
          remaining: (count) => `${count} left`,
          door: (day, state) => `Door ${day} ${state}`,
        }}
      />,
    );
    expect(screen.getByText("2 left")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Door 1 closed" }));
    expect(changes).toEqual([[2, 1]]);
    expect(screen.getByRole("button", { name: "Door 1 closed" })).toBeTruthy();
  });

  it("通过 adapter 接入自有数据结构", () => {
    const api = { gifts: [{ date: 5, name: "明信片" }] };
    render(
      <AdventDoors
        title="十二月"
        data={api}
        adapter={(source: typeof api) =>
          source.gifts.map((gift) => ({ day: gift.date, label: gift.name }))
        }
      />,
    );
    expect(screen.getByRole("button", { name: "第 5 扇门，可以打开" })).toBeTruthy();
  });

  it("无数据为空态，错误态可重试", async () => {
    const user = userEvent.setup();
    let retries = 0;
    const { rerender } = render(<AdventDoors title="十二月" />);
    expect(screen.getByText("还没有可以开启的小门")).toBeTruthy();
    rerender(<AdventDoors title="十二月" status="error" onRetry={() => (retries += 1)} />);
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});

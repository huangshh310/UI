import { cleanup, render, screen, within, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { BlockedOnYou, type BlockedSpan } from "../../index.js";

afterEach(cleanup);
const at = (minute: number) => minute * 60_000;
const agents = [
  { id: "ops", name: "运维助手" },
  { id: "idle", name: "测试助手" },
];
const request: BlockedSpan = {
  id: "release",
  agent: "ops",
  kind: "wait",
  title: "发布",
  ask: "是否发布新版本？",
  start: new Date(at(5)),
};
const props = {
  agents,
  now: at(20),
  from: 0,
  to: at(30),
  formatTime: (t: number) => `T${t / 60_000}`,
};

describe("BlockedOnYou", () => {
  it("批准传回原请求，外部更新后显示答复时间，历史记录不再提供操作", async () => {
    const user = userEvent.setup();
    const approved: BlockedSpan[] = [];
    const resolve = (span: BlockedSpan) => {
      approved.push(span);
    };
    const view = render(<BlockedOnYou {...props} spans={[request]} onResolve={resolve} />);
    const trigger = screen.getByRole("button", { name: /运维助手.*发布/ });
    await user.tab();
    expect(document.activeElement).toBe(trigger);
    await user.keyboard("{Enter}");
    const approve = await screen.findByRole("button", { name: "批准" });
    await waitFor(() => expect(document.activeElement).toBe(approve));
    await user.click(approve);
    expect(approved[0]).toBe(request);
    expect(screen.getByRole("status").textContent).toContain("1 项待处理");
    view.rerender(
      <BlockedOnYou {...props} spans={[{ ...request, end: at(17) }]} onResolve={resolve} />,
    );
    expect(screen.getByRole("status").textContent).toContain("暂无待处理");
    await user.click(trigger);
    const dialog = within(await screen.findByRole("dialog"));
    expect(dialog.getByText("T17")).toBeTruthy();
    expect(dialog.getByText("12m")).toBeTruthy();
    expect(dialog.queryByRole("button")).toBeNull();
  });
  it("忽略未知智能体、无效起点与未来任务，未来结束时间截到当前，窗口只累计可见等待", () => {
    const spans: BlockedSpan[] = [
      request,
      { ...request, id: "other", agent: "absent" },
      { ...request, id: "future", start: at(25) },
      { ...request, id: "bad", start: new Date(NaN) },
      { ...request, id: "reverse", end: at(3) },
      { ...request, id: "past", end: at(9) },
      { ...request, id: "running", agent: "idle", start: at(18), end: at(23) },
    ];
    render(<BlockedOnYou {...props} from={at(10)} spans={spans} />);
    expect(screen.getAllByRole("button").map((el) => el.getAttribute("aria-label"))).toEqual([
      expect.stringMatching(/运维助手.*10m/),
      expect.stringMatching(/测试助手.*2m/),
    ]);
    expect(screen.getByRole("status").textContent).toContain("累计等待 12m");
  });
  it("只读等待随时间增长，工作段跳过 Tab，Escape 返回原等待段", async () => {
    const user = userEvent.setup();
    const spans: BlockedSpan[] = [
      { id: "job", agent: "ops", kind: "work", title: "构建", start: 0, end: at(5) },
      request,
    ];
    const view = render(<BlockedOnYou {...props} spans={spans} />);
    await user.tab();
    const trigger = screen.getByRole("button");
    await user.keyboard(" ");
    view.rerender(<BlockedOnYou {...props} now={at(28)} spans={spans} />);
    const dialog = within(await screen.findByRole("dialog"));
    expect(dialog.getByText("23m")).toBeTruthy();
    expect(dialog.queryByRole("button")).toBeNull();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });
});

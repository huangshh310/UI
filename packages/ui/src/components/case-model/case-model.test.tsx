import { cleanup, render, screen, within, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, it, expect, afterEach } from "vitest";
import { CaseModel, type CaseFile } from "../../index.js";

afterEach(cleanup);
const file: CaseFile = {
  id: "claim",
  name: "理赔",
  stages: [{ id: "s", label: "核查" }],
  tasks: [
    {
      id: "review",
      stage: "s",
      label: "核准",
      kind: "person",
      by: "王明",
      entry: ["check", "form"],
    },
    { id: "check", stage: "s", label: "复查", kind: "person", by: "李欣", optional: true },
  ],
  items: [{ id: "form", label: "申请表" }],
  milestones: [{ id: "paid", stage: "s", label: "结案", entry: ["review"] }],
};

describe("CaseModel", () => {
  it("计划内的可选任务会阻塞审批，批准后解锁下一步和里程碑", async () => {
    const user = userEvent.setup();
    const approvals: string[] = [];
    render(
      <CaseModel
        {...file}
        planned={["check"]}
        autoApprove={false}
        loop={false}
        onApprove={(id) => approvals.push(id)}
      />,
    );
    await user.click(screen.getByRole("button", { name: /核准.*等待/ }));
    expect(within(await screen.findByRole("dialog")).getByText("复查")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "批准" })).toBeNull();
    await user.keyboard("{Escape}");
    for (const name of [/复查.*待审批/, /核准.*待审批/]) {
      await user.click(screen.getByRole("button", { name }));
      await user.click(await screen.findByRole("button", { name: "批准" }));
    }
    expect(approvals).toEqual(["check", "review"]);
    expect(screen.getByRole("button", { name: /结案.*已达成/ })).toBeTruthy();
  });
  it("略过未计划的任务，资料抵达后按依赖执行，包括逆序声明的任务", async () => {
    render(
      <CaseModel
        {...file}
        items={[{ id: "form", label: "申请表", at: 100 }]}
        tasks={[{ ...file.tasks[0]!, takes: 10 }, file.tasks[1]!]}
        loop={false}
      />,
    );
    expect(screen.getByRole("listitem").textContent).toBe("申请表，未到达");
    expect(await screen.findByRole("button", { name: /结案.*已达成/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /复查.*可选/ })).toBeTruthy();
  });
  it("切换和重启清除临时计划，方向键只通知新打开的案件", async () => {
    const user = userEvent.setup();
    const events: string[] = [];
    render(
      <CaseModel
        cases={[file, { ...file, id: "b", name: "回访" }]}
        defaultCase="b"
        onCaseChange={(id) => events.push(id)}
        onPlan={(id) => events.push(id)}
        autoApprove={false}
      />,
    );
    const first = screen.getByRole("tab", { name: "理赔" });
    await user.tab();
    await user.keyboard("{Home}");
    await waitFor(() => expect(first.getAttribute("aria-selected")).toBe("true"));
    await user.click(screen.getByRole("button", { name: /复查.*可选/ }));
    await user.click(await screen.findByRole("button", { name: "计划任务" }));
    expect(screen.getByRole("button", { name: /复查.*待审批/ })).toBeTruthy();
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "重新开始" }));
    expect(screen.getByRole("button", { name: /复查.*可选/ })).toBeTruthy();
    expect(events).toEqual(["claim", "check"]);
  });
  it("未知条件和循环依赖不会提前完成", () => {
    render(<CaseModel {...file} tasks={[{ ...file.tasks[0]!, entry: ["paid", "unknown"] }]} />);
    expect(screen.getByRole("button", { name: /结案.*未达成/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /核准.*等待/ })).toBeTruthy();
  });
});

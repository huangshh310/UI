import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, it, expect } from "vitest";
import { DecisionPipeline, type PipeRun } from "../../index.js";
afterEach(cleanup);
const steps = [
  { id: "s", kind: "extract", label: "Extract" },
  { id: "check", label: "Verify", kind: "check" },
];
const run: PipeRun = {
  id: "first",
  title: "Request",
  results: { s: { value: "Pro", wire: "plan=Pro", ms: 0.42, cost: 0.00002 } },
  action: { label: "Billing", status: "Sent" },
};
it("仅合计执行的调用，打开和关闭信息托盘，切换请求", async () => {
  const user = userEvent.setup();
  render(
    <DecisionPipeline
      steps={steps}
      runs={[run, { ...run, id: "2", title: "Second" }]}
      autoPlay={false}
    />,
  );
  expect(screen.getByRole("status").textContent).toContain("1 call in 0.42 ms for $0.00002");
  expect(screen.getByRole("button", { name: /Verify.*skipped/i })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: /Extract/ }));
  expect(screen.getByText("Passed on")).toBeTruthy();
  await user.keyboard("{Escape}");
  expect(screen.queryByText("Passed on")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("status").textContent).toContain("Second");
});
it("输入缺失时不展示臆测值", () => {
  render(
    <DecisionPipeline
      steps={steps}
      autoPlay={false}
      runs={[{ ...run, results: { s: { missing: true, value: "guess", ms: 2, cost: 0 } } }]}
    />,
  );
  expect(screen.queryByText("guess")).toBeNull();
  expect(screen.getAllByText("Not in input").length).toBeGreaterThan(0);
});

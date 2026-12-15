import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, it, expect } from "vitest";
import { DecisionTree, type TreeDecision } from "../../index.js";
afterEach(cleanup);
const d: TreeDecision = {
  id: "a",
  question: "Merge?",
  agent: "Agent",
  options: [
    { label: "Keep", pick: true, effects: [[{ text: "Risk", note: "Will duplicate" }]] },
    {
      label: "Merge",
      next: { question: "Into which?", options: [{ label: "First" }, { label: "Last" }] },
    },
  ],
};
it("依次查看注释、选择子分支，处理后切换下一项", async () => {
  const user = userEvent.setup();
  const chosen: string[] = [];
  render(
    <DecisionTree
      decisions={[d, { ...d, id: "b", question: "Again?" }]}
      onChoose={(_, choice) => {
        if ("option" in choice) chosen.push(choice.option.label);
      }}
    />,
  );
  await user.tab();
  await user.keyboard("f");
  expect(screen.getByRole("tooltip").textContent).toContain("Will duplicate");
  await user.keyboard("{Escape}2");
  expect(screen.getByText("Into which?")).toBeTruthy();
  await user.keyboard("2");
  expect(chosen).toEqual(["Last"]);
  expect(await screen.findByText("Again?")).toBeTruthy();
});
it("预览和展开子分支都保留原问题，可取消并直接选择子项", async () => {
  const user = userEvent.setup();
  const paths: (readonly number[])[] = [];
  render(
    <DecisionTree
      decisions={[d]}
      onChoose={(_, choice) => {
        if ("option" in choice && choice.path) paths.push(choice.path);
      }}
    />,
  );
  const branch = screen.getByRole("button", { name: "Merge" });
  await user.click(branch);
  expect(screen.getByText("Merge?")).toBeTruthy();
  expect(branch.getAttribute("aria-pressed")).toBe("true");
  await user.keyboard("{Escape}");
  expect(branch.getAttribute("aria-pressed")).toBe("false");
  await user.click(screen.getByRole("button", { name: "Last" }));
  expect(paths).toEqual([[1, 1]]);
});
it("自定义异步指令可重试，保留答复", async () => {
  const user = userEvent.setup();
  let calls = 0;
  render(
    <DecisionTree
      decisions={[d]}
      onChoose={async (_, choice) => {
        calls++;
        if (calls === 1) throw new Error("Offline");
        return "other" in choice ? "Received " + choice.other : "";
      }}
    />,
  );
  await user.click(screen.getByRole("button", { name: /Other/ }));
  await user.keyboard("Wait{Enter}");
  expect(await screen.findByRole("alert")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(await screen.findByText("Received Wait")).toBeTruthy();
});

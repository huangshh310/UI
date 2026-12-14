import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, it, expect } from "vitest";
import { DeepResearchProgress, type ResearchSource, type ResearchSection } from "../../index.js";
afterEach(cleanup);
const sources: ResearchSource[] = [
  {
    id: "a",
    domain: "one.test",
    title: "One",
    status: "read",
    sections: ["p"],
    quote: "Monthly credits",
    mark: "credits",
  },
  { id: "b", domain: "two.test", title: "Two", status: "reading", quote: "Two quotes" },
];
const sections: ResearchSection[] = [
  { id: "p", title: "Pricing", status: "writing", words: 25, cites: ["a"] },
];
const props = { sources, sections, question: "How much?" };
it("键盘定位来源，固定卡片与关闭，继续深入指定章节", async () => {
  const user = userEvent.setup();
  const ids: string[] = [];
  render(<DeepResearchProgress {...props} onDeeper={(id) => ids.push(id)} />);
  await user.tab();
  await user.keyboard("{End}{Enter}");
  expect(screen.getByRole("tooltip").textContent).toContain("Two quotes");
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("tooltip")).toBeNull();
  await user.keyboard("{Home}");
  expect(screen.getByRole("tooltip").textContent).toContain("Monthly credits");
  await user.click(screen.getByRole("button", { name: /Dig deeper/ }));
  expect(ids).toEqual(["p"]);
});
it("停止后隐藏操作，完成后提供报告", async () => {
  const user = userEvent.setup();
  const events: string[] = [];
  const view = render(<DeepResearchProgress {...props} onStop={() => events.push("stop")} />);
  await user.click(screen.getByRole("button", { name: "Stop" }));
  view.rerender(<DeepResearchProgress {...props} status="stopped" />);
  expect(screen.getByText("Stopped")).toBeTruthy();
  view.rerender(
    <DeepResearchProgress {...props} status="done" onOpen={() => events.push("open")} />,
  );
  await user.click(screen.getByRole("button", { name: "Open report" }));
  expect(events).toEqual(["stop", "open"]);
});

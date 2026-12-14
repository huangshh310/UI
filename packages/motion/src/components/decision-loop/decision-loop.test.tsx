import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, it, expect } from "vitest";
import { DecisionLoop } from "../../index.js";
afterEach(cleanup);
const events = [
  { id: "1", title: "Billing", decision: { choice: "refund", scores: { refund: 0.85 } } },
  { id: "2", title: "Duplicate", decision: { choice: "refund", scores: { refund: 0.97 } } },
];
const actions = [{ id: "refund", label: "Refund" }];
it("阈值包含等号，未通过后跳过后续规则并重新路由", async () => {
  const user = userEvent.setup();
  const routes: string[] = [];
  const seen: string[] = [];
  render(
    <DecisionLoop
      autoPlay={false}
      actions={actions}
      events={events}
      rules={[
        { id: "first", code: "first", test: (e) => e.id === "1" },
        {
          id: "last",
          code: "last",
          test: (e) => {
            seen.push(e.id);
            return true;
          },
        },
      ]}
      onRoute={(e, id) => routes.push(e.id + id)}
    />,
  );
  expect(screen.getByRole("status").textContent).toContain("→ Refund");
  await user.click(screen.getByRole("button", { name: "Raise" }));
  expect(screen.getByRole("status").textContent).toContain("→ Human review");
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("status").textContent).toContain("Duplicate");
  expect(seen).not.toContain("2");
  expect(routes).toEqual(["1refund", "1review", "2review"]);
});
it("阈值边界保留焦点，模型信息可关闭", async () => {
  const user = userEvent.setup();
  render(
    <DecisionLoop
      events={events}
      actions={actions}
      autoPlay={false}
      defaultThreshold={0.95}
      model={{ name: "Router", id: "rt", details: [{ label: "Region", value: "EU" }] }}
    />,
  );
  const raise = screen.getByRole("button", { name: "Raise" });
  await user.click(raise);
  expect(document.activeElement).toBe(raise);
  await user.click(screen.getByRole("button", { name: /Router/ }));
  expect(screen.getByText("Region")).toBeTruthy();
  await user.keyboard("{Escape}");
  expect(screen.queryByText("Region")).toBeNull();
});

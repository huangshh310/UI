import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { CriticalPath, type CriticalSpan, type CriticalWhatIf } from "../../index.js";

afterEach(cleanup);
const lanes = [
  { id: "a", name: "Writer" },
  { id: "b", name: "Tester" },
];
const spans: CriticalSpan[] = [
  { id: "plan", name: "plan", lane: "a", kind: "agent", duration: 1000 },
  { id: "tests", name: "tests", lane: "b", kind: "tool", duration: 20400, deps: ["plan"] },
  {
    id: "translate",
    name: "translate",
    lane: "a",
    kind: "llm",
    duration: 22000,
    detail: "Three languages",
  },
  {
    id: "ship",
    name: "ship",
    lane: "a",
    kind: "tool",
    start: 25000,
    duration: 1000,
    deps: ["translate", "tests"],
  },
];

function setup() {
  const changes: CriticalWhatIf[] = [];
  const user = userEvent.setup();
  render(<CriticalPath lanes={lanes} spans={spans} onChange={(value) => changes.push(value)} />);
  return { user, changes };
}

describe("CriticalPath", () => {
  it("并行分支切换后保留合流前的等待，复位后恢复焦点与原始路径", async () => {
    const { user, changes } = setup();
    await user.tab();
    await user.keyboard("{ArrowRight}{Shift>}{ArrowLeft>4/}{/Shift}");
    expect(changes.at(-1)).toMatchObject({
      durations: { translate: 20000 },
      baseEnd: 26000,
      end: 24400,
      critical: ["plan", "tests", "ship"],
    });
    const translate = screen.getByRole("button", {
      name: /translate, Writer, 20 s, was 22 s, 0.4 s slack/,
    });
    expect(document.activeElement).toBe(translate);
    expect(screen.getByRole("status").textContent).toContain("Run ends 1.6 s earlier");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(changes.at(-1)).toEqual({
      durations: {},
      lanes: {},
      end: 26000,
      baseEnd: 26000,
      critical: ["plan", "translate", "ship"],
    });
    expect(document.activeElement).toBe(translate);
  });

  it("在目标泳道串行执行，保留详情焦点并支持键盘复位", async () => {
    const { user, changes } = setup();
    await user.tab();
    await user.keyboard("{End}{Home}{ArrowRight}{Enter}");
    expect(screen.getByText("Three languages")).toBeTruthy();
    await user.keyboard("{Escape}{Alt>}{ArrowDown}{/Alt}");
    expect(screen.queryByText("Three languages")).toBeNull();
    expect(changes.at(-1)).toMatchObject({ lanes: { translate: "b" }, end: 46400 });
    expect(document.activeElement?.getAttribute("aria-label")).toContain("translate, Tester");
    await user.keyboard("r{ArrowDown}");
    expect(document.activeElement?.getAttribute("aria-label")).toContain("tests, Tester");
    await user.tab();
    expect(document.activeElement).toBe(document.body);
  });

  it("忽略未知依赖和环路，乱序输入仍按依赖排程，更新数据后清除过期编辑", async () => {
    const user = userEvent.setup();
    const data: CriticalSpan[] = [{ ...spans[1]!, deps: ["missing", "plan", "tests"] }, spans[0]!];
    const view = render(
      <CriticalPath lanes={lanes} spans={data} step={100} formatDuration={(ms) => `${ms}ms`} />,
    );
    const plan = screen.getByRole("button", { name: /plan, Writer/ });
    plan.focus();
    await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(screen.getByText(/of 21500ms/)).toBeTruthy();
    view.rerender(<CriticalPath lanes={lanes} spans={[{ ...spans[0]!, duration: 4000 }]} />);
    expect(
      screen.getByRole("button", { name: /plan, Writer, 4 s, on the critical path/ }),
    ).toBeTruthy();
  });
});

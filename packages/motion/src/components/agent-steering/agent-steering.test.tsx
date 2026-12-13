import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentSteering, type SteerStep } from "../../index.js";

afterEach(cleanup);
const steps: SteerStep[] = [
  { id: "scan", title: "扫描", duration: 1400, status: "done" },
  { id: "run", title: "迁移", status: "active" },
];
const base = { steps, title: "迁移用户表", agent: "Opus" };
const note = { id: "legacy", text: "保留旧表" };

describe("AgentSteering", () => {
  it("输入法确认不发送，保留换行，区分下一步和立即执行", async () => {
    const user = userEvent.setup(),
      queued: string[] = [],
      immediate: string[] = [];
    render(
      <AgentSteering
        {...base}
        onQueue={(text) => queued.push(text)}
        onInterrupt={(text) => immediate.push(text)}
      />,
    );
    const field = screen.getByRole("textbox");
    await user.type(field, "  兼容");
    fireEvent.keyDown(field, { key: "Enter", isComposing: true });
    await user.keyboard("{Shift>}{Enter}{/Shift}旧数据  {Enter}");
    expect(queued).toEqual(["兼容\n旧数据"]);
    await user.keyboard("现在执行{Control>}{Enter}{/Control}");
    await user.keyboard("补充{Meta>}{Enter}{/Meta}");
    expect(immediate).toEqual(["现在执行", "补充"]);
    await user.keyboard("取消{Escape}{Enter}");
    expect(queued).toHaveLength(1);
    expect(screen.getByRole("button", { name: "加入下一步" }).hasAttribute("disabled")).toBe(true);
  });
  it("排队指令立即执行时传递原 ID，不清空正在编辑的草稿；采纳后关联到步骤并播报", async () => {
    const user = userEvent.setup();
    const ids: string[] = [];
    const view = render(
      <AgentSteering
        {...base}
        queue={[note]}
        draft="另一条"
        onInterrupt={(_, id) => ids.push(id!)}
      />,
    );
    await user.click(screen.getByRole("button", { name: /立即执行.*保留旧表/ }));
    expect(ids).toEqual(["legacy"]);
    expect(screen.getByDisplayValue("另一条")).toBeTruthy();
    view.rerender(
      <AgentSteering
        {...base}
        steps={[steps[0]!, { ...steps[1]!, notes: [{ ...note, picked: "now" }] }]}
      />,
    );
    const plan = screen.getByRole("list", { name: "执行计划" });
    expect(within(plan).getByText(note.text).closest("li")?.getAttribute("aria-current")).toBe(
      "step",
    );
    expect(screen.getByRole("status").textContent).toContain(note.text);
  });
  it("受控输入仅通知变更，任务结束后收起输入框且保留未采用的指令", async () => {
    const changes: string[] = [];
    const user = userEvent.setup();
    const view = render(
      <AgentSteering
        {...base}
        status="paused"
        draft="指定版本"
        onDraftChange={(v) => changes.push(v)}
        onQueue={(v) => changes.push(v)}
      />,
    );
    await user.click(screen.getByRole("button", { name: "加入下一步" }));
    expect(changes).toEqual(["指定版本", ""]);
    expect(screen.getByDisplayValue("指定版本")).toBeTruthy();
    view.rerender(<AgentSteering {...base} queue={[note]} status="done" />);
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByText(note.text)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

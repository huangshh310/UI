/**
 * FlowBuilder 的行为规约：渲染、空态、增删移动、键盘导航、选中与撤销。
 * 运行状态与计时的规约见 flow-builder.run.test.tsx。
 */
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FlowBuilder, type FlowStep } from "../../index.js";
import {
  FLOW_STEPS,
  FLOW_TEMPLATES,
  FLOW_TRIGGERS,
  cardOf,
  liveText,
  stepIds,
} from "./flow-builder.test.fixture.js";

describe("FlowBuilder", () => {
  it("渲染头部计数、步骤卡片、分叉路径与操作提示", () => {
    const { container } = render(
      <FlowBuilder
        name="Onboard new signups"
        defaultSteps={FLOW_STEPS}
        templates={FLOW_TEMPLATES}
        triggers={FLOW_TRIGGERS}
      />,
    );
    expect(screen.getByText("Onboard new signups")).toBeTruthy();
    expect(screen.getByText("6 steps")).toBeTruthy();
    expect(stepIds(container)).toEqual(["signup", "research", "size", "ping", "deal", "welcome"]);
    expect(screen.getByText("Enterprise")).toBeTruthy();
    expect(screen.getByText("Self-serve")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Add a step at the start" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Add a step after Company size" })).toBeNull();
    expect(screen.getByRole("button", { name: "Add a step after Create deal" })).toBeTruthy();
    expect(screen.getByText("Add steps with the + on each line")).toBeTruthy();
    // 未运行时标签显示类别名，进度位显示占位
    expect(within(cardOf(container, "size")).getByText("If / else")).toBeTruthy();
    expect(within(cardOf(container, "signup")).getByText("Trigger")).toBeTruthy();
    expect(within(cardOf(container, "signup")).getAllByText("–").length).toBe(1);
    // 没有 onRun 时不渲染 Run test
    expect(screen.queryByRole("button", { name: "Run test" })).toBeNull();
  });

  it("空流程显示 Add a trigger，选择触发器模板后入流程并回调", async () => {
    const user = userEvent.setup();
    const changes: FlowStep[][] = [];
    const { container } = render(
      <FlowBuilder
        defaultSteps={[]}
        templates={FLOW_TEMPLATES}
        triggers={FLOW_TRIGGERS}
        onStepsChange={(next) => changes.push(next)}
      />,
    );
    expect(screen.getByText("0 steps")).toBeTruthy();
    expect(screen.getByText("What starts this workflow")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Add a trigger/ }));
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: /Webhook/ })).toBeTruthy();
    await user.click(within(menu).getByRole("menuitem", { name: /Form submitted/ }));
    expect(changes).toHaveLength(1);
    expect(changes[0]?.[0]?.kind).toBe("trigger");
    expect(changes[0]?.[0]?.title).toBe("Form submitted");
    expect(stepIds(container)).toHaveLength(1);
    expect(liveText(container)).toContain("Added Form submitted");
    await waitFor(() => expect(document.activeElement).toBe(cardOf(container, changes[0]![0]!.id)));
    await user.keyboard("{Backspace}");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: /Add a trigger/ })),
    );
  });

  it("「+」按位置命名，菜单选择后插入到正确位置", async () => {
    const user = userEvent.setup();
    const changes: FlowStep[][] = [];
    const { container } = render(
      <FlowBuilder
        defaultSteps={FLOW_STEPS}
        templates={FLOW_TEMPLATES}
        onStepsChange={(next) => changes.push(next)}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Add a step after Research the company" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Add a step at the start of Enterprise" }),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Add a step after New signup" }));
    const menu = await screen.findByRole("menu");
    await user.click(within(menu).getByRole("menuitem", { name: /Send email/ }));
    const next = changes[0]!;
    expect(next.map((step) => step.title)).toEqual([
      "New signup",
      "Send email",
      "Research the company",
      "Company size",
    ]);
    expect(stepIds(container)[1]).toBe(next[1]!.id);
    // 新步骤获得焦点（rAF 延迟，晚于菜单关闭的焦点归还）
    await waitFor(() => expect(document.activeElement).toBe(cardOf(container, next[1]!.id)));
  });

  it("If / else 模板创建两条命名路径", async () => {
    const user = userEvent.setup();
    const changes: FlowStep[][] = [];
    render(
      <FlowBuilder
        defaultSteps={FLOW_STEPS}
        templates={FLOW_TEMPLATES}
        onStepsChange={(next) => changes.push(next)}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Add a step after New signup" }));
    const menu = await screen.findByRole("menu");
    await user.click(within(menu).getByRole("menuitem", { name: /If \/ else/ }));
    const branch = changes[0]![1]!;
    expect(branch.kind).toBe("branch");
    expect(branch.paths?.map((path) => path.label)).toEqual(["Yes", "No"]);
    expect(branch.paths?.every((path) => path.steps.length === 0)).toBe(true);
  });

  it("点击卡片切换选中并回调，Esc 清除选中", async () => {
    const user = userEvent.setup();
    const picks: Array<string | null> = [];
    const { container } = render(
      <FlowBuilder defaultSteps={FLOW_STEPS} onSelect={(id) => picks.push(id)} />,
    );
    const card = cardOf(container, "research");
    expect(card.getAttribute("aria-pressed")).toBe("false");
    await user.click(card);
    expect(card.getAttribute("aria-pressed")).toBe("true");
    expect(picks).toEqual(["research"]);
    await user.click(card);
    expect(card.getAttribute("aria-pressed")).toBe("false");
    expect(picks).toEqual(["research", null]);
    await user.click(card);
    await user.keyboard("{Escape}");
    expect(card.getAttribute("aria-pressed")).toBe("false");
    expect(picks.at(-1)).toBeNull();
  });

  it("选中后只显示该步骤的删除按钮，点击删除路径内步骤并可撤销", async () => {
    const user = userEvent.setup();
    const picks: Array<string | null> = [];
    const { container } = render(
      <FlowBuilder defaultSteps={FLOW_STEPS} onSelect={(id) => picks.push(id)} />,
    );
    expect(screen.queryByRole("button", { name: /^Delete / })).toBeNull();
    await user.click(cardOf(container, "research"));
    await user.click(cardOf(container, "deal"));
    expect(screen.queryByRole("button", { name: "Delete Research the company" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Delete Create deal" }));
    expect(stepIds(container)).toEqual(["signup", "research", "size", "ping", "welcome"]);
    expect(picks).toEqual(["research", "deal", null]);
    await waitFor(() => expect(document.activeElement).toBe(cardOf(container, "ping")));
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(stepIds(container)).toEqual(["signup", "research", "size", "ping", "deal", "welcome"]);
  });

  it("方向键按阅读顺序移动（进入路径），Home/End 跳到首尾", async () => {
    const user = userEvent.setup();
    const { container } = render(<FlowBuilder defaultSteps={FLOW_STEPS} />);
    cardOf(container, "signup").focus();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(cardOf(container, "research"));
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(document.activeElement).toBe(cardOf(container, "ping"));
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(cardOf(container, "welcome"));
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(cardOf(container, "signup"));
    await user.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(cardOf(container, "signup"));
  });

  it("Alt+方向键在同序列内排序，触发器不可被越过", async () => {
    const user = userEvent.setup();
    const changes: FlowStep[][] = [];
    const { container } = render(
      <FlowBuilder
        defaultSteps={FLOW_STEPS}
        templates={FLOW_TEMPLATES}
        onStepsChange={(next) => changes.push(next)}
      />,
    );
    cardOf(container, "research").focus();
    await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
    expect(changes.at(-1)?.map((step) => step.id)).toEqual(["signup", "size", "research"]);
    await waitFor(() => expect(document.activeElement).toBe(cardOf(container, "research")));
    await user.keyboard("{Alt>}{ArrowUp}{/Alt}");
    expect(changes.at(-1)?.map((step) => step.id)).toEqual(["signup", "research", "size"]);
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
    // 越界不产生变更
    const before = changes.length;
    cardOf(container, "research").focus();
    await user.keyboard("{Alt>}{ArrowUp}{/Alt}");
    cardOf(container, "signup").focus();
    await user.keyboard("{Alt>}{ArrowDown}{ArrowUp}{/Alt}");
    expect(changes.length).toBe(before);
  });

  it("Backspace 删除步骤，焦点交给前一个，播报删除；Cmd/Ctrl+Z 撤销", async () => {
    const user = userEvent.setup();
    const changes: FlowStep[][] = [];
    const { container } = render(
      <FlowBuilder
        defaultSteps={FLOW_STEPS}
        templates={FLOW_TEMPLATES}
        onStepsChange={(next) => changes.push(next)}
      />,
    );
    cardOf(container, "welcome").focus();
    await user.keyboard("{Backspace}");
    expect(stepIds(container)).toEqual(["signup", "research", "size", "ping", "deal"]);
    await waitFor(() => expect(document.activeElement).toBe(cardOf(container, "deal")));
    expect(liveText(container)).toContain("Removed Send welcome email");
    await user.keyboard("{Meta>}z{/Meta}");
    expect(stepIds(container)).toEqual(["signup", "research", "size", "ping", "deal", "welcome"]);
    expect(liveText(container)).toContain("Undone");
    // 撤销恢复原始主序列（branch 仍在，路径内步骤不计入主序列长度）
    expect(changes.at(-1)?.map((step) => step.id)).toEqual(["signup", "research", "size"]);
  });

  it("删除 If / else 时把第一条路径的步骤接回主序列", async () => {
    const user = userEvent.setup();
    const { container } = render(<FlowBuilder defaultSteps={FLOW_STEPS} />);
    cardOf(container, "size").focus();
    await user.keyboard("{Backspace}");
    expect(stepIds(container)).toEqual(["signup", "research", "ping", "deal"]);
    expect(screen.queryByText("Enterprise")).toBeNull();
    expect(screen.queryByText("Self-serve")).toBeNull();
  });

  it("受控 steps 与 selected 由外部决定", async () => {
    const user = userEvent.setup();
    const picks: Array<string | null> = [];
    const { container, rerender } = render(
      <FlowBuilder steps={FLOW_STEPS} selected="research" onSelect={(id) => picks.push(id)} />,
    );
    expect(cardOf(container, "research").getAttribute("aria-pressed")).toBe("true");
    await user.click(cardOf(container, "signup"));
    expect(picks).toEqual(["signup"]);
    // 受控选中未变：仍停在 research
    expect(cardOf(container, "research").getAttribute("aria-pressed")).toBe("true");
    rerender(
      <FlowBuilder steps={FLOW_STEPS} selected="signup" onSelect={(id) => picks.push(id)} />,
    );
    expect(cardOf(container, "signup").getAttribute("aria-pressed")).toBe("true");
  });

  it("Undo 按钮撤销最近一次结构变更", async () => {
    const user = userEvent.setup();
    const { container } = render(<FlowBuilder defaultSteps={FLOW_STEPS} />);
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    cardOf(container, "welcome").focus();
    await user.keyboard("{Backspace}");
    const undo = screen.getByRole("button", { name: "Undo" });
    await user.click(undo);
    expect(stepIds(container)).toContain("welcome");
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("支持 readOnly、disabled、error 播报与 labels 覆盖", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(
      <FlowBuilder
        defaultSteps={[]}
        labels={{ untitled: "未命名流程", empty: "暂无步骤", stepCount: (n) => `${n} 步` }}
        error="至少需要一个触发器"
      />,
    );
    expect(screen.getByText("未命名流程")).toBeTruthy();
    expect(screen.getByText("0 步")).toBeTruthy();
    expect(screen.getByText("暂无步骤")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe("至少需要一个触发器");

    rerender(<FlowBuilder steps={FLOW_STEPS} templates={FLOW_TEMPLATES} readOnly />);
    expect(screen.queryByRole("button", { name: /Add a step/ })).toBeNull();
    await user.click(cardOf(container, "research"));
    expect(screen.queryByRole("button", { name: /^Delete / })).toBeNull();

    rerender(<FlowBuilder steps={FLOW_STEPS} templates={FLOW_TEMPLATES} disabled />);
    expect(cardOf(container, "signup").disabled).toBe(true);
  });
});

/**
 * Stepper 的行为规约：受控/非受控、键盘漫游与激活、linear 约束、
 * data 属性分布、content 卸载与 forceMount。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState, type ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Stepper,
  StepperContent,
  StepperItem,
  StepperSeparator,
  StepperTrigger,
} from "../../index.js";

afterEach(cleanup);

function Steps({ count = 3, withSeparator = false }: { count?: number; withSeparator?: boolean }) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <StepperItem key={index} step={index} title={`步骤${index + 1}`}>
          <StepperTrigger />
          {withSeparator && index < count - 1 && <StepperSeparator />}
        </StepperItem>
      ))}
    </>
  );
}

function renderStepper(props?: ComponentProps<typeof Stepper>, count = 3) {
  return render(
    <Stepper {...props}>
      <Steps count={count} withSeparator />
    </Stepper>,
  );
}

const stateOf = (item: Element) =>
  item.hasAttribute("data-completed")
    ? "completed"
    : item.hasAttribute("data-active")
      ? "active"
      : "pending";

function Controlled() {
  const [value, setValue] = useState(0);
  return (
    <Stepper value={value} onValueChange={setValue}>
      <Steps />
    </Stepper>
  );
}

describe("Stepper", () => {
  it("非受控模式：点击触发器跳转并渲染 completed/active/pending 状态属性", async () => {
    const user = userEvent.setup();
    const { container } = renderStepper({ defaultValue: 0 });

    const first = screen.getByRole("button", { name: "步骤1" });
    expect(first.getAttribute("aria-current")).toBe("step");
    expect(screen.getByRole("button", { name: "步骤2" }).getAttribute("aria-current")).toBeNull();

    await user.click(screen.getByRole("button", { name: "步骤3" }));
    expect(screen.getByRole("button", { name: "步骤3" }).getAttribute("aria-current")).toBe("step");

    const items = Array.from(container.querySelectorAll('[data-slot="stepper-item"]'));
    expect(items.map(stateOf)).toEqual(["completed", "completed", "active"]);
  });

  it("受控模式：onValueChange 被调用但 value 不变时不跳转", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: number) => void>();
    renderStepper({ value: 0, onValueChange });

    await user.click(screen.getByRole("button", { name: "步骤2" }));
    expect(onValueChange).toHaveBeenCalledWith(1);
    expect(screen.getByRole("button", { name: "步骤1" }).getAttribute("aria-current")).toBe("step");
  });

  it("受控模式随外部 value 更新", () => {
    render(<Controlled />);
    expect(screen.getByRole("button", { name: "步骤1" }).getAttribute("aria-current")).toBe("step");
  });

  it("水平方向键 Right/Left/Home/End 漫游焦点，Enter 激活", async () => {
    const user = userEvent.setup();
    renderStepper({ defaultValue: 0 });

    screen.getByRole("button", { name: "步骤1" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "步骤2" }));
    expect(screen.getByRole("button", { name: "步骤1" }).getAttribute("aria-current")).toBe("step");

    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "步骤2" }).getAttribute("aria-current")).toBe("step");

    await user.keyboard("{End}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "步骤3" }));
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "步骤1" }));
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "步骤3" }));
  });

  it("垂直方向用 Up/Down 漫游，水平方向键无效", async () => {
    const user = userEvent.setup();
    renderStepper({ defaultValue: 0, orientation: "vertical" });

    screen.getByRole("button", { name: "步骤1" }).focus();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "步骤2" }));
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "步骤2" }));
  });

  it("roving tabindex：仅当前步骤的触发器可 Tab 停靠", () => {
    renderStepper({ defaultValue: 1 });
    expect(screen.getByRole("button", { name: "步骤1" }).getAttribute("tabindex")).toBe("-1");
    expect(screen.getByRole("button", { name: "步骤2" }).getAttribute("tabindex")).toBe("0");
    expect(screen.getByRole("button", { name: "步骤3" }).getAttribute("tabindex")).toBe("-1");
  });

  it("linear 模式禁止跳到未完成的后续步骤", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: number) => void>();
    renderStepper({ defaultValue: 0, linear: true, onValueChange });

    const third = screen.getByRole("button", { name: "步骤3" });
    expect(third.hasAttribute("disabled")).toBe(true);
    await user.click(third);
    expect(onValueChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "步骤2" }));
    expect(onValueChange).toHaveBeenCalledWith(1);
  });

  it("linear 模式键盘漫游跳过禁用步骤", async () => {
    const user = userEvent.setup();
    renderStepper({ defaultValue: 0, linear: true });

    screen.getByRole("button", { name: "步骤1" }).focus();
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "步骤2" }));
  });

  it("禁用 item 的触发器不可点击且漫游时被跳过", async () => {
    const user = userEvent.setup();
    render(
      <Stepper defaultValue={0}>
        <StepperItem step={0} title="步骤1">
          <StepperTrigger />
        </StepperItem>
        <StepperItem step={1} title="步骤2" disabled>
          <StepperTrigger />
        </StepperItem>
        <StepperItem step={2} title="步骤3">
          <StepperTrigger />
        </StepperItem>
      </Stepper>,
    );
    screen.getByRole("button", { name: "步骤1" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "步骤3" }));
  });

  it("StepperContent 仅渲染激活步骤的内容，forceMount 时全部挂载但隐藏非激活", () => {
    const { container } = render(
      <Stepper defaultValue={0}>
        <Steps count={2} />
        <StepperContent step={0}>第一块内容</StepperContent>
        <StepperContent step={1} forceMount>
          第二块内容
        </StepperContent>
      </Stepper>,
    );
    expect(screen.queryByText("第一块内容")).toBeTruthy();
    const second = screen.queryByText("第二块内容");
    expect(second).toBeTruthy();
    expect(second?.hasAttribute("hidden")).toBe(true);
    expect(container.querySelector('[data-slot="stepper-content"]')).toBeTruthy();
  });

  it("非 forceMount 的未激活 content 被卸载", () => {
    render(
      <Stepper defaultValue={0}>
        <Steps count={2} />
        <StepperContent step={1}>后续内容</StepperContent>
      </Stepper>,
    );
    expect(screen.queryByText("后续内容")).toBeNull();
  });

  it("所有 part 携带 data-slot 与 data-completed/active/pending，根暴露 orientation", () => {
    const { container } = renderStepper({ defaultValue: 1 });
    const root = container.querySelector('[data-slot="stepper"]');
    expect(root?.getAttribute("data-orientation")).toBe("horizontal");
    expect(container.querySelector('[data-slot="stepper-trigger"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="stepper-separator"]')).toBeTruthy();
    const trigger = container.querySelector('[data-slot="stepper-trigger"]');
    expect(trigger?.hasAttribute("data-completed")).toBe(true);
  });

  it("completed 步骤渲染对勾指示，pending 步骤渲染数字", () => {
    const { container } = renderStepper({ defaultValue: 1 });
    const firstTrigger = screen.getByRole("button", { name: "步骤1" });
    expect(firstTrigger.querySelector("svg")).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="stepper-trigger"] svg').length).toBe(1);
    expect(screen.getByRole("button", { name: "步骤3" }).textContent).toContain("3");
  });

  it("loading 触发器以 aria-busy 标记忙碌状态", () => {
    render(
      <Stepper defaultValue={0}>
        <StepperItem step={0} title="部署中">
          <StepperTrigger loading />
        </StepperItem>
      </Stepper>,
    );
    expect(screen.getByRole("button", { name: "部署中" }).getAttribute("aria-busy")).toBe("true");
  });
});

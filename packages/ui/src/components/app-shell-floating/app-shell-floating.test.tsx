import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppShellFloating, type AppShellFloatingData } from "../../index.js";

const DATA: AppShellFloatingData = {
  workspace: { name: "Float Space" },
  navItems: [{ id: "overview", label: "总览" }],
};

describe("AppShellFloating", () => {
  it("以 floating 形态渲染浮动白卡三栏并支持空态", () => {
    const { container, rerender } = render(
      <AppShellFloating data={DATA}>
        <div>浮动内容</div>
      </AppShellFloating>,
    );
    expect(container.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "floating",
    );
    expect(screen.getByText("浮动内容")).toBeTruthy();

    rerender(<AppShellFloating status="loading" />);
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy();
  });
});

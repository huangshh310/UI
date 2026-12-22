import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppShellIsland, type AppShellIslandData } from "../../index.js";

const DATA: AppShellIslandData = {
  workspace: { name: "Island Space" },
  navItems: [{ id: "home", label: "首页" }],
};

describe("AppShellIsland", () => {
  it("以 island 形态渲染岛式面板并支持 adapter 转换", () => {
    const { container } = render(
      <AppShellIsland
        data={{ org: "Northwind" }}
        adapter={(raw: { org: string }) => ({
          workspace: { name: raw.org },
          navItems: DATA.navItems,
        })}
      >
        <div>岛式画布</div>
      </AppShellIsland>,
    );
    expect(container.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "island",
    );
    expect(screen.getByText("Northwind")).toBeTruthy();
    expect(screen.getByText("岛式画布")).toBeTruthy();
  });
});

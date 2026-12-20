import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SettingsBlock, type SettingsBlockData, type WorkspaceSettingsState } from "../../index.js";

afterEach(cleanup);

const DATA: SettingsBlockData = {
  regions: [
    { value: "r-east", label: "East" },
    { value: "r-west", label: "West" },
  ],
  members: [
    { id: "a", name: "Ada", status: "online" },
    { id: "b", name: "Bo" },
  ],
};

describe("SettingsBlock", () => {
  it("渲染使用者提供的成员，编辑后保存回调当前偏好", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn<(value: WorkspaceSettingsState) => void>();

    render(
      <SettingsBlock
        title="工作区"
        data={DATA}
        defaultValue={{ region: "r-east" }}
        onSave={onSave}
      />,
    );
    expect(screen.getByText("1 人在线")).toBeTruthy();
    expect(screen.getByText("当前共 2 位拥有发布权限的成员。")).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "部署区域" }).textContent).toContain("East");

    await user.click(screen.getByRole("checkbox", { name: /发布状态告警/ }));
    expect(screen.getByText("有未保存的更改")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "保存设置" }));

    expect(onSave).toHaveBeenCalledWith({
      region: "r-east",
      releaseAlert: false,
      auditAlert: true,
    });
    expect(screen.getByText("设置已保存")).toBeTruthy();
  });

  it("adapter 把接口结构转换为数据模型", () => {
    interface Api {
      zones: { id: string; name: string }[];
      staff: { uid: string; display: string }[];
    }
    render(
      <SettingsBlock
        data={{ zones: [{ id: "z1", name: "Zone 1" }], staff: [{ uid: "u1", display: "Kai" }] }}
        adapter={(api: Api) => ({
          regions: api.zones.map((z) => ({ value: z.id, label: z.name })),
          members: api.staff.map((s) => ({ id: s.uid, name: s.display })),
        })}
        defaultValue={{ region: "z1" }}
      />,
    );
    expect(screen.getByRole("combobox", { name: "部署区域" }).textContent).toContain("Zone 1");
    expect(screen.getByText("当前共 1 位拥有发布权限的成员。")).toBeTruthy();
  });

  it("加载、空、错误态保留标题，错误态可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<SettingsBlock title="工作区" status="loading" />);
    expect(screen.getByText("工作区")).toBeTruthy();
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(<SettingsBlock title="工作区" data={{ regions: [], members: [] }} />);
    expect(screen.getByText("暂无可配置的区域与成员")).toBeTruthy();

    rerender(<SettingsBlock title="工作区" status="error" error="服务不可用" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("未提供 onSave 时不渲染保存栏；labels 覆盖内部文案", () => {
    render(
      <SettingsBlock
        data={DATA}
        labels={{ membersTitle: "Team", membersOnline: (n) => `${n} online` }}
      />,
    );
    expect(screen.queryByRole("button", { name: "保存设置" })).toBeNull();
    expect(screen.getByText("Team")).toBeTruthy();
    expect(screen.getByText("1 online")).toBeTruthy();
  });

  it("受控模式：外部载入新值后重置回到该值", async () => {
    const user = userEvent.setup();
    const onReset = vi.fn<(value: WorkspaceSettingsState) => void>();
    const Harness = () => {
      const [value, setValue] = useState<WorkspaceSettingsState>({
        region: "r-east",
        releaseAlert: true,
        auditAlert: true,
      });
      return (
        <>
          <button
            type="button"
            onClick={() => setValue({ region: "r-west", releaseAlert: false, auditAlert: false })}
          >
            load
          </button>
          <SettingsBlock
            data={DATA}
            value={value}
            onValueChange={setValue}
            onSave={vi.fn<(value: WorkspaceSettingsState) => void>()}
            onReset={onReset}
          />
        </>
      );
    };
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: "load" }));
    expect(screen.queryByText("有未保存的更改")).toBeNull();

    await user.click(screen.getByRole("checkbox", { name: /无障碍回归巡检/ }));
    expect(screen.getByText("有未保存的更改")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重置" }));

    const loaded = { region: "r-west", releaseAlert: false, auditAlert: false };
    expect(onReset).toHaveBeenCalledWith(loaded);
    expect(
      screen.getByRole("checkbox", { name: /无障碍回归巡检/ }).getAttribute("aria-checked"),
    ).toBe("false");
  });

  it("sectioned 变体标记在根节点", () => {
    const { container } = render(<SettingsBlock variant="sectioned" data={DATA} />);
    expect(
      container.querySelector('[data-slot="settings-block"]')?.getAttribute("data-variant"),
    ).toBe("sectioned");
  });
});

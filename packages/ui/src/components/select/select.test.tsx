/**
 * Select 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Select } from "../../index.js";

const OPTIONS = [
  { value: "tokyo", label: "东京" },
  { value: "singapore", label: "新加坡" },
  { value: "frankfurt", label: "法兰克福", disabled: true },
];

afterEach(cleanup);

describe("Select", () => {
  it("打开选项并选择单选值，禁用选项不会触发回调", async () => {
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(
      <Select
        label="部署区域"
        placeholder="选择区域"
        options={OPTIONS}
        onValueChange={onValueChange}
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "部署区域" });

    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("option", { name: /新加坡/ }));
    expect(onValueChange).toHaveBeenCalledWith("singapore");
    expect(trigger.textContent).toContain("新加坡");

    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("option", { name: /法兰克福/ }));
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("multiple 模式连续选择并以数组回调", async () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    render(<Select multiple label="节点" options={OPTIONS} onValueChange={onValueChange} />);

    await userEvent.click(screen.getByRole("combobox", { name: "节点" }));
    await userEvent.click(await screen.findByRole("option", { name: /东京/ }));
    await userEvent.click(screen.getByRole("option", { name: /新加坡/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(["tokyo", "singapore"]);
  });

  it("受控单选由 value 决定显示，清空按钮名称可经 labels 覆盖", async () => {
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(
      <Select
        label="Region"
        options={OPTIONS}
        value="tokyo"
        clearable
        onValueChange={onValueChange}
        labels={{ clear: "Clear region" }}
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "Region" });

    await userEvent.click(screen.getByRole("button", { name: "Clear region" }));
    expect(onValueChange).toHaveBeenCalledWith(null);
    expect(trigger.textContent).toContain("东京");
  });

  it("多选面板底栏计数与清空文案可经 labels 覆盖", async () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    render(
      <Select
        multiple
        label="Nodes"
        options={OPTIONS}
        defaultValue={["tokyo"]}
        onValueChange={onValueChange}
        labels={{ selectedCount: (count) => `${count} selected`, clearAll: "Reset" }}
      />,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "Nodes" }));
    expect(await screen.findByText("1 selected")).toBeTruthy();
    await userEvent.click(await screen.findByRole("button", { name: "Reset" }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("options 为空时面板显示空态，可经 emptyState 自定义", async () => {
    const { rerender } = render(<Select label="Empty" options={[]} />);
    await userEvent.click(screen.getByRole("combobox", { name: "Empty" }));
    expect(await screen.findByText("暂无可选项")).toBeTruthy();

    rerender(<Select label="Empty" options={[]} emptyState="No regions" />);
    expect(await screen.findByText("No regions")).toBeTruthy();
  });
});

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
});

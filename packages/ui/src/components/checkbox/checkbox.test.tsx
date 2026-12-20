/**
 * Checkbox 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Checkbox } from "../../index.js";

afterEach(cleanup);

describe("Checkbox", () => {
  it("点击标签或按空格切换勾选并回调 onCheckedChange", async () => {
    const onCheckedChange = vi.fn<(checked: boolean) => void>();
    render(<Checkbox label="接受条款" onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole("checkbox", { name: "接受条款" });

    await userEvent.click(screen.getByText("接受条款"));
    expect(box.getAttribute("aria-checked")).toBe("true");

    box.focus();
    await userEvent.keyboard(" ");
    expect(box.getAttribute("aria-checked")).toBe("false");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });

  it("受控模式只回调变更，由外部 checked 决定勾选状态", async () => {
    const onCheckedChange = vi.fn<(checked: boolean) => void>();
    const view = render(
      <Checkbox label="订阅" checked={false} onCheckedChange={onCheckedChange} />,
    );
    const box = screen.getByRole("checkbox", { name: "订阅" });
    await userEvent.click(box);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(box.getAttribute("aria-checked")).toBe("false");
    view.rerender(<Checkbox label="订阅" checked onCheckedChange={onCheckedChange} />);
    expect(box.getAttribute("aria-checked")).toBe("true");
  });

  it("错误文案在无标签时同样渲染并经 aria-describedby 关联", () => {
    render(<Checkbox aria-label="同意条款" error="请先同意" />);
    const box = screen.getByRole("checkbox", { name: "同意条款" });
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("请先同意");
    expect(box.getAttribute("aria-describedby")).toBe(alert.id);
    expect(box.getAttribute("aria-invalid")).toBe("true");
  });

  it("readOnly 时点击不改变勾选状态", async () => {
    render(<Checkbox label="只读项" readOnly defaultChecked />);
    const box = screen.getByRole("checkbox", { name: "只读项" });
    await userEvent.click(box);
    expect(box.getAttribute("aria-checked")).toBe("true");
  });
});

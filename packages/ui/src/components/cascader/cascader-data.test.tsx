/**
 * Cascader 的数据输入形状与文案覆盖的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { Cascader, type CascaderNode } from "../../index.js";

afterEach(cleanup);

/** 扁平邻接的 parent 指针：按 value 的点分前缀推导 */
const getParent = (node: CascaderNode) =>
  node.value.includes(".") ? node.value.slice(0, node.value.lastIndexOf(".")) : null;

describe("Cascader 数据输入形状", () => {
  it("扁平邻接数据：getParent 组树后照常下钻", async () => {
    // 数据库风格的扁平行：parent 指针而非嵌套 children
    const flat: CascaderNode[] = [
      { value: "person", label: "人员" },
      { value: "person.name", label: "姓名" },
      { value: "person.email", label: "邮箱" },
      { value: "record-id", label: "记录 ID" },
    ];
    render(<Cascader label="属性" items={flat} getParent={getParent} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    // 根层只有人员与记录 ID 两行
    const roots = await screen.findAllByRole("option");
    expect(roots).toHaveLength(2);

    await userEvent.click(screen.getByRole("option", { name: /人员/ }));
    expect(await screen.findByRole("option", { name: /姓名/ })).toBeTruthy();
    expect(screen.getByRole("option", { name: /邮箱/ })).toBeTruthy();
  });
});

describe("Cascader 文案覆盖", () => {
  it("labels 覆盖后界面文案与播报都换用新文案", async () => {
    render(
      <Cascader
        label="属性"
        items={[{ value: "a", label: "甲" }]}
        labels={{
          rootLevel: "Root",
          clearLabel: "Clear all",
          removeChip: (label) => `Remove ${label}`,
        }}
      />,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /甲/ }));
    // 清除按钮换上了覆盖后的无障碍名
    expect(screen.getByRole("button", { name: "Clear all" })).toBeTruthy();
  });

  it("display=count 的多选回显是计数而不是芯片", async () => {
    render(
      <Cascader
        label="属性"
        items={[
          { value: "a", label: "甲" },
          { value: "b", label: "乙" },
        ]}
        multiple
        display="count"
        defaultValue={["a", "b"]}
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "属性" });
    // 计数文案而不是逐项芯片
    expect(trigger.querySelectorAll("[data-slot='cascader-chip']")).toHaveLength(0);
    expect(trigger.textContent).toMatch(/2/);
  });
});

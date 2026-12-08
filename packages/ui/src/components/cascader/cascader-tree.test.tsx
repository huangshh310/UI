/**
 * Cascader tree 模式的行为规约：原地展开、APG 树键盘与树行 aria 语义。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Cascader, type CascaderNode } from "../../index.js";

const ATTRIBUTES: CascaderNode[] = [
  { value: "record-id", label: "记录 ID" },
  {
    value: "person",
    label: "人员",
    children: [
      { value: "person.name", label: "姓名" },
      { value: "person.email", label: "邮箱" },
      {
        value: "person.company",
        label: "公司",
        children: [
          { value: "person.company.name", label: "公司名称" },
          { value: "person.company.size", label: "公司规模" },
        ],
      },
    ],
  },
  { value: "created-at", label: "创建时间" },
];

afterEach(cleanup);

/** 打开弹层并等输入框聚焦落位 */
const openAndFocus = async () => {
  await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
  const input = await screen.findByRole("combobox", { name: /搜索/ });
  await screen.findAllByRole("option");
  await waitFor(() => expect(document.activeElement).toBe(input));
  return input;
};

describe("Cascader tree 模式", () => {
  it("初始只展示根层行，分支行点击后子行原地出现", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} mode="tree" />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    const initial = await screen.findAllByRole("option");
    expect(initial).toHaveLength(3);

    await userEvent.click(screen.getByRole("option", { name: /人员/ }));
    // 子行原地插入：姓名、邮箱、公司都可见，根层行仍在
    const rows = await screen.findAllByRole("option");
    expect(rows.length).toBe(3 + 3);
    expect(rows.map((r) => r.textContent)).toEqual(
      expect.arrayContaining([
        expect.stringContaining("记录 ID"),
        expect.stringContaining("姓名"),
        expect.stringContaining("公司"),
      ]),
    );
  });

  it("分支行再次点击收起子树", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} mode="tree" />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await screen.findAllByRole("option");
    await userEvent.click(screen.getByRole("option", { name: /人员/ }));
    expect((await screen.findAllByRole("option")).length).toBe(6);

    await userEvent.click(screen.getByRole("option", { name: /人员/ }));
    expect((await screen.findAllByRole("option")).length).toBe(3);
  });

  it("分支行携带 aria-expanded，树行携带 level/setsize/posinset", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} mode="tree" />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    const person = await screen.findByRole("option", { name: /人员/ });
    expect(person.getAttribute("aria-expanded")).toBe("false");
    expect(person.getAttribute("aria-level")).toBe("1");
    expect(person.getAttribute("aria-setsize")).toBe("3");
    expect(person.getAttribute("aria-posinset")).toBe("2");

    await userEvent.click(person);
    expect(screen.getByRole("option", { name: /人员/ }).getAttribute("aria-expanded")).toBe("true");
    const name = await screen.findByRole("option", { name: /姓名/ });
    expect(name.getAttribute("aria-level")).toBe("2");
    expect(name.getAttribute("aria-posinset")).toBe("1");
  });

  it("叶子行点击提交并关闭", async () => {
    const onValueChange = vi.fn<() => void>();
    render(<Cascader label="属性" items={ATTRIBUTES} mode="tree" onValueChange={onValueChange} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /记录 ID/ }));
    expect(onValueChange).toHaveBeenCalledWith(
      "record-id",
      expect.objectContaining({ reason: "select" }),
    );
  });

  it("键盘：右箭头展开高亮分支，再按一次进入第一个子行；左箭头收起", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} mode="tree" />);

    const input = await openAndFocus();
    // 高亮移到「人员」（第二行）
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await userEvent.keyboard("{ArrowRight}");
    expect(await screen.findByRole("option", { name: /姓名/ })).toBeTruthy();
    expect(screen.getByRole("option", { name: /人员/ }).getAttribute("aria-expanded")).toBe("true");

    // 已展开时再按右箭头：高亮进入第一个子行
    await userEvent.keyboard("{ArrowRight}");
    // 再按左箭头：高亮回到父级或收起
    await userEvent.keyboard("{ArrowLeft}");
    // 最终收起验证：连续按左箭头直到子行消失
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => {
      expect(screen.queryByRole("option", { name: /姓名/ })).toBeNull();
    });
    expect(input).toBeTruthy();
  });

  it("树模式展开折叠通过播报区宣布", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} mode="tree" />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await screen.findAllByRole("option");
    await userEvent.click(screen.getByRole("option", { name: /人员/ }));

    const status = document.querySelector("[data-slot='cascader-status']");
    expect(status!.textContent).toContain("人员");
  });
});

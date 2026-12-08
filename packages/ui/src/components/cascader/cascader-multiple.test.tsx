/**
 * Cascader 多选与 cascade 级联勾选的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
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

/** 点击行尾 chevron 下钻：cascade 模式点行主体是勾选，导航走这个独立目标 */
const drillIn = async (name: RegExp) => {
  const row = await screen.findByRole("option", { name });
  const chevron = row.querySelector("[data-slot='cascader-item-chevron']");
  expect(chevron).toBeTruthy();
  await userEvent.click(chevron as HTMLElement);
};

describe("Cascader 多选", () => {
  it("点击叶子切换选中且弹层保持打开，触发器回显芯片", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} multiple />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /记录 ID/ }));

    // 弹层保持打开，行仍可见
    expect(screen.getByRole("option", { name: /记录 ID/ })).toBeTruthy();
    // 触发器出现芯片
    const trigger = screen.getByRole("combobox", { name: "属性" });
    expect(trigger.textContent).toContain("记录 ID");

    await userEvent.click(screen.getByRole("option", { name: /创建时间/ }));
    expect(trigger.textContent).toContain("创建时间");
  });

  it("再次点击已选叶子取消选中", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} multiple defaultValue={["record-id"]} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /记录 ID/ }));

    const trigger = screen.getByRole("combobox", { name: "属性" });
    expect(trigger.textContent).not.toContain("记录 ID");
  });

  it("芯片的移除按钮取消对应选中", async () => {
    render(
      <Cascader
        label="属性"
        items={ATTRIBUTES}
        multiple
        defaultValue={["record-id", "created-at"]}
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "属性" });
    expect(trigger.textContent).toContain("记录 ID");

    await userEvent.click(screen.getByRole("button", { name: /移除.*记录 ID/ }));
    expect(trigger.textContent).not.toContain("记录 ID");
    expect(trigger.textContent).toContain("创建时间");
  });

  it("分支行点击下钻而非勾选", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} multiple />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /人员/ }));

    // 下钻到第二层，没有选中任何东西
    expect(await screen.findByRole("option", { name: /姓名/ })).toBeTruthy();
    const trigger = screen.getByRole("combobox", { name: "属性" });
    expect(trigger.textContent).not.toContain("姓名");
  });

  it("max 上限：超出拒绝选择并播报", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} multiple max={1} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /记录 ID/ }));
    await userEvent.click(screen.getByRole("option", { name: /创建时间/ }));

    const trigger = screen.getByRole("combobox", { name: "属性" });
    expect(trigger.textContent).toContain("记录 ID");
    expect(trigger.textContent).not.toContain("创建时间");
    const status = document.querySelector("[data-slot='cascader-status']");
    expect(status!.textContent).toContain("1");
  });

  it("清除按钮清空全部选中", async () => {
    render(
      <Cascader
        label="属性"
        items={ATTRIBUTES}
        multiple
        defaultValue={["record-id", "created-at"]}
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "属性" });
    expect(trigger.textContent).toContain("记录 ID");
    await userEvent.click(screen.getByRole("button", { name: /清空|清除/ }));
    expect(trigger.textContent).not.toContain("记录 ID");
    expect(trigger.textContent).not.toContain("创建时间");
  });
});

describe("Cascader cascade 级联勾选", () => {
  it("点击分支行勾选整棵子树", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} multiple cascade />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /人员/ }));

    // 「人员」整棵子树入选：姓名、邮箱、公司、公司名称、公司规模
    const trigger = screen.getByRole("combobox", { name: "属性" });
    expect(trigger.textContent).toContain("姓名");
    expect(trigger.textContent).toContain("邮箱");
  });

  it("选中部分后代时分支行呈现半选态", async () => {
    render(
      <Cascader
        label="属性"
        items={ATTRIBUTES}
        multiple
        cascade
        defaultValue={["person.name"]}
        revealSelection={false}
      />,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    const person = await screen.findByRole("option", { name: /人员/ });
    expect(person.getAttribute("data-indeterminate")).not.toBeNull();
  });

  it("子节点全部选中时祖先自动调和为选中", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} multiple cascade />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await drillIn(/人员/);
    await screen.findByRole("option", { name: /姓名/ });
    await drillIn(/^公司/);
    await screen.findByRole("option", { name: /公司名称/ });
    await userEvent.click(screen.getByRole("option", { name: /公司名称/ }));
    await userEvent.click(screen.getByRole("option", { name: /公司规模/ }));

    // 「公司」分支自身应调和为选中：芯片里有一个文本恰好是「公司」
    const chips = document.querySelectorAll("[data-slot='cascader-chip']");
    const chipTexts = [...chips].map((chip) => chip.textContent);
    expect(chipTexts).toContain("公司");
  });

  it("取消分支勾选移出整棵子树", async () => {
    render(
      <Cascader
        label="属性"
        items={ATTRIBUTES}
        multiple
        cascade
        defaultValue={[
          "person.name",
          "person.email",
          "person.company",
          "person.company.name",
          "person.company.size",
          "person",
        ]}
        revealSelection={false}
      />,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /人员/ }));

    const trigger = screen.getByRole("combobox", { name: "属性" });
    expect(trigger.textContent).not.toContain("姓名");
    expect(trigger.textContent).not.toContain("邮箱");
  });

  it("芯片移除叶子后祖先被调和降级，不留父选子不选", async () => {
    render(
      <Cascader
        label="属性"
        items={ATTRIBUTES}
        multiple
        cascade
        defaultValue={["person", "person.name", "person.email"]}
        revealSelection={false}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: /移除.*姓名/ }));

    // 「人员」分支因子节点不再全选而被调和移出，芯片只剩「邮箱」
    const chipTexts = [...document.querySelectorAll("[data-slot='cascader-chip']")].map(
      (chip) => chip.textContent,
    );
    expect(chipTexts).not.toContain("人员");
    expect(chipTexts.some((text) => text?.includes("邮箱"))).toBe(true);
    expect(chipTexts.some((text) => text?.includes("姓名"))).toBe(false);

    // 面板里人员行不再是全选态，而是半选态
    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    const person = await screen.findByRole("option", { name: /人员/ });
    expect(person.getAttribute("data-indeterminate")).not.toBeNull();
  });

  it("芯片移除分支时连带移出整棵子树", async () => {
    render(
      <Cascader
        label="属性"
        items={ATTRIBUTES}
        multiple
        cascade
        defaultValue={["person", "person.name", "person.email", "created-at"]}
        revealSelection={false}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: /移除.*人员/ }));

    const chipTexts = [...document.querySelectorAll("[data-slot='cascader-chip']")].map(
      (chip) => chip.textContent,
    );
    expect(chipTexts.some((text) => text?.includes("姓名"))).toBe(false);
    expect(chipTexts.some((text) => text?.includes("邮箱"))).toBe(false);
    expect(chipTexts.some((text) => text?.includes("创建时间"))).toBe(true);
  });
});

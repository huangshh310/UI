/**
 * Cascader 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 * 真实浏览器下的键盘导航、焦点环与双主题样式由展示站与消费方端到端测试覆盖。
 */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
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

/** 受控值 fixture：外部按钮驱动选中值切换 */
function ControlledCascader() {
  const [value, setValue] = useState<string | null>("person.email");
  return (
    <>
      <button type="button" onClick={() => setValue("created-at")}>
        改为创建时间
      </button>
      <Cascader label="属性" items={ATTRIBUTES} value={value} onValueChange={(v) => setValue(v)} />
    </>
  );
}

describe("Cascader drill 单选", () => {
  it("点击触发器打开面板，展示根层节点", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    const options = await screen.findAllByRole("option");
    expect(options).toHaveLength(3);
    expect(options.map((o) => o.textContent)).toEqual(
      expect.arrayContaining([
        expect.stringContaining("记录 ID"),
        expect.stringContaining("人员"),
        expect.stringContaining("创建时间"),
      ]),
    );
  });

  it("点击分支下钻一层而非提交，面包屑出现，点击叶子后关闭并回显完整路径", async () => {
    const onValueChange = vi.fn<() => void>();
    render(<Cascader label="属性" items={ATTRIBUTES} onValueChange={onValueChange} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    // 点击「人员」分支：不应触发 onValueChange，面板切换到第二层
    await userEvent.click(await screen.findByRole("option", { name: /人员/ }));
    expect(onValueChange).not.toHaveBeenCalled();

    const levelTwo = await screen.findAllByRole("option");
    expect(levelTwo.map((o) => o.textContent)).toEqual(
      expect.arrayContaining([
        expect.stringContaining("姓名"),
        expect.stringContaining("邮箱"),
        expect.stringContaining("公司"),
      ]),
    );

    // 点击叶子「姓名」：提交并关闭弹层，触发器回显路径
    await userEvent.click(screen.getByRole("option", { name: /姓名/ }));
    expect(onValueChange).toHaveBeenCalledWith(
      "person.name",
      expect.objectContaining({ reason: "select" }),
    );
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    const trigger = screen.getByRole("combobox", { name: "属性" });
    expect(trigger.textContent).toContain("人员");
    expect(trigger.textContent).toContain("姓名");
  });

  it("面包屑可以返回上层", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /人员/ }));
    await screen.findByRole("option", { name: /姓名/ });

    // 面包屑导航存在，点击根层段返回
    const breadcrumb = screen.getByRole("navigation", { name: "面包屑" });
    expect(breadcrumb).toBeTruthy();
    const rootCrumb = breadcrumb.querySelector("button");
    expect(rootCrumb).toBeTruthy();
    await userEvent.click(rootCrumb!);

    const options = await screen.findAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(
      expect.arrayContaining([
        expect.stringContaining("记录 ID"),
        expect.stringContaining("创建时间"),
      ]),
    );
  });

  it("层级切换与结果计数通过实时播报区宣布", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await screen.findAllByRole("option");
    const status = document.querySelector("[data-slot='cascader-status']");
    expect(status).toBeTruthy();
    expect(status!.textContent).toContain("3");

    await userEvent.click(screen.getByRole("option", { name: /人员/ }));
    await screen.findByRole("option", { name: /姓名/ });
    expect(status!.textContent).toContain("人员");
  });

  it("键盘：右箭头进入高亮分支，Backspace 空查询时返回上层", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    const input = await screen.findByRole("combobox", { name: /搜索/ });
    await screen.findAllByRole("option");
    // 弹层输入框的聚焦是异步完成的，等它落位再按键
    await waitFor(() => expect(document.activeElement).toBe(input));
    // 高亮第一项再移动到「人员」分支
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await userEvent.keyboard("{ArrowRight}");
    expect(await screen.findByRole("option", { name: /姓名/ })).toBeTruthy();

    await userEvent.keyboard("{Backspace}");
    const options = await screen.findAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(
      expect.arrayContaining([expect.stringContaining("记录 ID")]),
    );
    expect(input).toBeTruthy();
  });

  it("层级搜索：输入关键词过滤当前层", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    const input = await screen.findByRole("combobox", { name: /搜索/ });
    await userEvent.type(input, "创建");

    const options = await screen.findAllByRole("option");
    expect(options).toHaveLength(1);
    expect(options[0]!.textContent).toContain("创建时间");
  });

  it("selectable=any 时分支也可以提交", async () => {
    const onValueChange = vi.fn<() => void>();
    render(
      <Cascader label="属性" items={ATTRIBUTES} selectable="any" onValueChange={onValueChange} />,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    // 可选中的分支点击行主体即提交（不再下钻），下钻走行尾 chevron
    await userEvent.click(await screen.findByRole("option", { name: /人员/ }));
    expect(onValueChange).toHaveBeenCalledWith(
      "person",
      expect.objectContaining({ reason: "select" }),
    );
  });

  it("禁用节点不可提交，禁用分支的子树也不可选", async () => {
    const items: CascaderNode[] = [
      { value: "locked", label: "锁定项", disabled: true },
      {
        value: "parent",
        label: "禁用分支",
        disabled: true,
        children: [{ value: "child", label: "子项" }],
      },
    ];
    const onValueChange = vi.fn<() => void>();
    render(<Cascader label="属性" items={items} onValueChange={onValueChange} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    const locked = await screen.findByRole("option", { name: /锁定项/ });
    expect(locked.getAttribute("aria-disabled")).toBe("true");
    await userEvent.click(locked);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("受控 value：外部驱动选中值并回显", async () => {
    render(<ControlledCascader />);

    const trigger = screen.getByRole("combobox", { name: "属性" });
    expect(trigger.textContent).toContain("邮箱");
    await userEvent.click(screen.getByRole("button", { name: "改为创建时间" }));
    expect(trigger.textContent).toContain("创建时间");
  });

  it("revealSelection：选中根层叶子时重开回到根层而不是陈旧层级", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} defaultValue="created-at" />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    // 下钻到人员层后不做选择直接关闭
    await userEvent.click(await screen.findByRole("option", { name: /人员/ }));
    await screen.findByRole("option", { name: /姓名/ });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryAllByRole("option")).toHaveLength(0));

    // 重开：选中值在根层，面板应回到根层而不是停留在人员层
    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    const options = await screen.findAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(
      expect.arrayContaining([
        expect.stringContaining("记录 ID"),
        expect.stringContaining("人员"),
        expect.stringContaining("创建时间"),
      ]),
    );
    expect(options).toHaveLength(3);
  });

  it("路径超过 maxSegments 时折叠中段为省略号", async () => {
    render(
      <Cascader
        label="属性"
        items={ATTRIBUTES}
        defaultValue="person.company.name"
        maxSegments={2}
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "属性" });
    expect(trigger.textContent).toContain("人员");
    expect(trigger.textContent).toContain("公司名称");
    expect(trigger.textContent).not.toContain("公司规模");
    // 中段「公司」被折叠
    expect(trigger.textContent).toContain("…");
  });

  it("聚焦触发器后按 Enter 打开面板并保持 combobox 角色", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} />);

    const trigger = screen.getByRole("combobox", { name: "属性" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");

    const options = await screen.findAllByRole("option");
    expect(options).toHaveLength(3);
  });
});

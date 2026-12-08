/**
 * Cascader columns 模式（Miller columns）的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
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

describe("Cascader columns 模式", () => {
  it("点击分支后新列并排出现，父列保持可见", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} mode="columns" />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /人员/ }));

    // 最深的活动列出现人员子节点；父列的「记录 ID」「创建时间」仍以回放行形式可见
    expect(await screen.findByRole("option", { name: /姓名/ })).toBeTruthy();
    const columns = document.querySelector("[data-slot='cascader-columns']");
    expect(columns).toBeTruthy();
    expect(columns!.textContent).toContain("记录 ID");
    expect(columns!.textContent).toContain("人员");
  });

  it("回放列的行不是 option，最深列的行才是 option", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} mode="columns" />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /人员/ }));
    await screen.findByRole("option", { name: /姓名/ });

    // 回放列的「人员」是 button 而不是 option
    expect(screen.queryByRole("option", { name: /^人员/ })).toBeNull();
    const trailPanes = document.querySelectorAll("[data-slot='cascader-trail-pane']");
    expect(trailPanes).toHaveLength(1);
    expect(trailPanes[0]!.textContent).toContain("人员");
  });

  it("最深列点击叶子提交并关闭", async () => {
    const onValueChange = vi.fn<() => void>();
    render(
      <Cascader label="属性" items={ATTRIBUTES} mode="columns" onValueChange={onValueChange} />,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /人员/ }));
    await userEvent.click(await screen.findByRole("option", { name: /姓名/ }));

    expect(onValueChange).toHaveBeenCalledWith(
      "person.name",
      expect.objectContaining({ reason: "select" }),
    );
  });

  it("回放列点击另一个分支时在该深度重建路径", async () => {
    const items: CascaderNode[] = [
      {
        value: "alpha",
        label: "甲",
        children: [{ value: "alpha.x", label: "甲 X" }],
      },
      {
        value: "beta",
        label: "乙",
        children: [{ value: "beta.y", label: "乙 Y" }],
      },
    ];
    render(<Cascader label="属性" items={items} mode="columns" />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /甲/ }));
    await screen.findByRole("option", { name: /甲 X/ });

    // 在回放列点击「乙」：活动列换成乙的子节点
    const trailPane = document.querySelector("[data-slot='cascader-trail-pane']")!;
    const betaRow = [...trailPane.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("乙"),
    );
    await userEvent.click(betaRow!);

    expect(await screen.findByRole("option", { name: /乙 Y/ })).toBeTruthy();
    expect(screen.queryByRole("option", { name: /甲 X/ })).toBeNull();
  });

  it("下钻两层后出现两个回放列", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} mode="columns" />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /人员/ }));
    await userEvent.click(await screen.findByRole("option", { name: /^公司/ }));
    await screen.findByRole("option", { name: /公司名称/ });

    const trailPanes = document.querySelectorAll("[data-slot='cascader-trail-pane']");
    expect(trailPanes).toHaveLength(2);
  });
});

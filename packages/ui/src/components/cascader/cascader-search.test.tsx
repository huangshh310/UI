/**
 * Cascader 搜索范围（level/deep/global）的行为规约。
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

describe("Cascader 搜索 scope", () => {
  it("deep：命中跨层铺平，分支与后代同时出现", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} searchScope="deep" />);

    const input = await openAndFocus();
    await userEvent.type(input, "公司");

    const options = await screen.findAllByRole("option");
    const texts = options.map((o) => o.textContent);
    // 命中包含分支「公司」与它的两个后代叶子，跨层铺平
    expect(texts.some((t) => t?.includes("公司名称"))).toBe(true);
    expect(texts.some((t) => t?.includes("公司规模"))).toBe(true);
    // 不命中的节点不出现
    expect(texts.some((t) => t?.includes("记录 ID"))).toBe(false);
  });

  it("deep：命中行携带祖先路径标注", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} searchScope="deep" />);

    const input = await openAndFocus();
    await userEvent.type(input, "公司名称");

    const hit = await screen.findByRole("option", { name: /公司名称/ });
    // 路径标注：人员 / 公司 出现在命中行内
    expect(hit.textContent).toContain("人员");
    expect(hit.textContent).toContain("公司");
  });

  it("deep：下钻后搜索只命中当前层级子树", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} searchScope="deep" />);

    const input = await openAndFocus();
    // 先下钻进「人员」
    await userEvent.click(await screen.findByRole("option", { name: /人员/ }));
    await screen.findByRole("option", { name: /姓名/ });
    await userEvent.type(input, "公司");

    const options = await screen.findAllByRole("option");
    const texts = options.map((o) => o.textContent);
    expect(texts.some((t) => t?.includes("公司名称"))).toBe(true);
    // 根层其他节点不参与
    expect(texts.some((t) => t?.includes("创建时间"))).toBe(false);
  });

  it("global：从任何位置搜索全树", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} searchScope="global" />);

    const input = await openAndFocus();
    await userEvent.type(input, "姓名");

    const options = await screen.findAllByRole("option");
    expect(options).toHaveLength(1);
    expect(options[0]!.textContent).toContain("姓名");
  });

  it("搜索命中叶子可以直接提交", async () => {
    const onValueChange = vi.fn<() => void>();
    render(
      <Cascader
        label="属性"
        items={ATTRIBUTES}
        searchScope="global"
        onValueChange={onValueChange}
      />,
    );

    const input = await openAndFocus();
    await userEvent.type(input, "公司规模");
    await userEvent.click(await screen.findByRole("option", { name: /公司规模/ }));

    expect(onValueChange).toHaveBeenCalledWith(
      "person.company.size",
      expect.objectContaining({ reason: "select" }),
    );
  });

  it("搜索命中数通过实时播报区宣布", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} searchScope="global" />);

    const input = await openAndFocus();
    await userEvent.type(input, "公司");

    await waitFor(() => {
      const status = document.querySelector("[data-slot='cascader-status']");
      expect(status!.textContent).toMatch(/3|三/);
    });
  });

  it("命中关键词 keywords 的节点也能被搜到", async () => {
    const items: CascaderNode[] = [
      { value: "email", label: "邮箱", keywords: ["email", "邮件"] },
      { value: "other", label: "其他" },
    ];
    render(<Cascader label="属性" items={items} searchScope="global" />);

    const input = await openAndFocus();
    await userEvent.type(input, "email");

    const options = await screen.findAllByRole("option");
    expect(options).toHaveLength(1);
    expect(options[0]!.textContent).toContain("邮箱");
  });

  it("点击搜索命中的分支跳到它的真实位置，面包屑路径完整", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} searchScope="global" />);

    const input = await openAndFocus();
    await userEvent.type(input, "公司");
    // 点击分支「公司」命中行尾部的 chevron 下钻（叶子命中行没有 chevron）
    const hits = await screen.findAllByRole("option", { name: /公司/ });
    const branchHit = hits.find((row) => row.querySelector("[data-slot='cascader-item-chevron']"));
    expect(branchHit).toBeTruthy();
    await userEvent.click(
      branchHit!.querySelector("[data-slot='cascader-item-chevron']") as HTMLElement,
    );

    // 进入公司层，看到两个叶子
    await screen.findByRole("option", { name: /公司名称/ });
    // 面包屑应该包含完整祖先链：根层 > 人员 > 公司
    const breadcrumb = screen.getByRole("navigation", { name: "面包屑" });
    expect(breadcrumb.textContent).toContain("人员");
  });
});

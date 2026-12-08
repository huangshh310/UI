/**
 * Cascader 异步层级加载的行为规约：分层取数、分页、失败重试。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Cascader, type CascaderLoadResult, type CascaderNode } from "../../index.js";

afterEach(cleanup);

type GetChildren = (
  node: CascaderNode | null,
  context: { signal: AbortSignal; cursor?: string; reason?: string },
) => Promise<CascaderNode[] | CascaderLoadResult>;

/** 根层异步，「人员」分支异步两层 */
const asyncTree = (): GetChildren => {
  const database: Record<string, CascaderNode[]> = {
    root: [
      { value: "record-id", label: "记录 ID" },
      { value: "person", label: "人员", hasChildren: true },
    ],
    person: [
      { value: "person.name", label: "姓名" },
      { value: "person.email", label: "邮箱" },
    ],
  };
  return async (node) => {
    const key = node ? node.value : "root";
    return database[key] ?? [];
  };
};

describe("Cascader 异步层级", () => {
  it("打开时异步加载根层，加载完成后行出现", async () => {
    render(<Cascader label="属性" items={[]} getChildren={asyncTree()} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    // 数据到达后行渲染
    expect(await screen.findByRole("option", { name: /人员/ })).toBeTruthy();
    expect(screen.getByRole("option", { name: /记录 ID/ })).toBeTruthy();
  });

  it("点击无静态子节点的分支触发该层加载", async () => {
    const getChildren = vi.fn<GetChildren>(asyncTree());
    render(<Cascader label="属性" items={[]} getChildren={getChildren} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await screen.findByRole("option", { name: /人员/ });
    await userEvent.click(screen.getByRole("option", { name: /人员/ }));

    expect(await screen.findByRole("option", { name: /姓名/ })).toBeTruthy();
    // 以 person 为键发起过请求
    expect(getChildren).toHaveBeenCalledWith(
      expect.objectContaining({ value: "person" }),
      expect.objectContaining({ reason: "level" }),
    );
  });

  it("分页：hasMore 时出现加载更多行，点击追加下一页", async () => {
    const pages: CascaderLoadResult[] = [
      { items: [{ value: "p1", label: "第一页项" }], nextCursor: "c2", hasMore: true },
      { items: [{ value: "p2", label: "第二页项" }], hasMore: false },
    ];
    let calls = 0;
    const getChildren: GetChildren = async () => {
      const page = pages[Math.min(calls, pages.length - 1)]!;
      calls += 1;
      return page;
    };
    render(<Cascader label="属性" items={[]} getChildren={getChildren} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    expect(await screen.findByRole("option", { name: /第一页项/ })).toBeTruthy();
    // 分页行出现
    const more = await screen.findByRole("option", { name: /加载更多|更多/ });
    await userEvent.click(more);

    // 第二页追加进来，两页并存
    expect(await screen.findByRole("option", { name: /第二页项/ })).toBeTruthy();
    expect(screen.getByRole("option", { name: /第一页项/ })).toBeTruthy();
    // 没有下一页了，分页行消失
    await waitFor(() => {
      expect(screen.queryByRole("option", { name: /加载更多|更多/ })).toBeNull();
    });
  });

  it("失败后展示错误与重试，重试成功恢复", async () => {
    let attempts = 0;
    const getChildren: GetChildren = async () => {
      attempts += 1;
      if (attempts === 1) throw new Error("network");
      return [{ value: "recovered", label: "恢复项" }];
    };
    render(<Cascader label="属性" items={[]} getChildren={getChildren} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    // 失败态出现重试按钮
    const retry = await screen.findByRole("button", { name: /重试/ });
    await userEvent.click(retry);

    expect(await screen.findByRole("option", { name: /恢复项/ })).toBeTruthy();
  });

  it("静态 children 已覆盖的分支不发起异步请求", async () => {
    const getChildren = vi.fn<GetChildren>(asyncTree());
    const items: CascaderNode[] = [
      {
        value: "static",
        label: "静态分支",
        children: [{ value: "static.leaf", label: "静态叶子" }],
      },
    ];
    render(<Cascader label="属性" items={items} getChildren={getChildren} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await userEvent.click(await screen.findByRole("option", { name: /静态分支/ }));
    expect(await screen.findByRole("option", { name: /静态叶子/ })).toBeTruthy();

    const branchCalls = getChildren.mock.calls.filter(
      ([node]) => node != null && (node as CascaderNode).value === "static",
    );
    expect(branchCalls).toHaveLength(0);
  });

  it("弹层关闭中止进行中的请求", async () => {
    let observedAbort = false;
    const getChildren: GetChildren = (_node, { signal }) =>
      new Promise((resolve) => {
        signal.addEventListener("abort", () => {
          observedAbort = true;
        });
        // 永不解决的请求：测试结束时靠中止收尾
        void resolve;
      });
    render(<Cascader label="属性" items={[]} getChildren={getChildren} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await screen.findByRole("combobox", { name: /搜索/ });
    // Escape 关闭弹层
    await userEvent.keyboard("{Escape}");

    await waitFor(() => expect(observedAbort).toBe(true));
  });

  it("resolvePath：受控值对应的节点尚未加载时，用承诺的路径解析回显", async () => {
    const resolvePath = vi.fn<(value: string) => Promise<CascaderNode[]>>(async (value: string) => {
      if (value === "person.name") {
        return [
          { value: "person", label: "人员" },
          { value: "person.name", label: "姓名" },
        ];
      }
      return [];
    });
    render(<Cascader label="属性" items={[]} value="person.name" resolvePath={resolvePath} />);

    // 触发器最终回显解析出的路径而不是裸 value
    const trigger = screen.getByRole("combobox", { name: "属性" });
    await waitFor(() => {
      expect(trigger.textContent).toContain("姓名");
    });
    expect(trigger.textContent).toContain("人员");
    expect(trigger.textContent).not.toBe("person.name");
  });
});

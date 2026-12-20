import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Tree, type TreeNode } from "../../index.js";

beforeAll(() => {
  if (typeof Element !== "undefined" && !Element.prototype.getAnimations) {
    Element.prototype.getAnimations = () => [];
  }
});

afterEach(cleanup);

const NODES = [
  {
    id: "src",
    label: "src",
    children: [
      { id: "src/index.ts", label: "index.ts" },
      { id: "src/theme.css", label: "theme.css" },
    ],
  },
  { id: "package.json", label: "package.json" },
];

const CHECK_TREE: TreeNode[] = [
  {
    id: "read",
    label: "读取权限",
    children: [
      { id: "read/docs", label: "读取文档" },
      { id: "read/assets", label: "读取素材" },
    ],
  },
  { id: "write", label: "写入权限" },
];

function checkboxOf(row: HTMLElement) {
  const box = row.querySelector<HTMLElement>(
    "span[aria-hidden='true'][data-unchecked], span[aria-hidden='true'][data-checked], span[aria-hidden='true'][data-indeterminate]",
  );
  expect(box, "行内应渲染复选框").not.toBeNull();
  return box as HTMLElement;
}

describe("Tree", () => {
  it("支持标准 tree/treeitem 语义、分支展开折叠与选中回调", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(val: string | null) => void>();

    render(<Tree ariaLabel="项目文件" nodes={NODES} onValueChange={onValueChange} />);
    expect(screen.getByRole("tree", { name: "项目文件" })).toBeTruthy();

    const srcItem = screen.getByRole("treeitem", { name: /src/ });
    srcItem.focus();
    await user.keyboard("{ArrowRight}");
    expect(await screen.findByRole("treeitem", { name: /index\.ts/ })).toBeTruthy();

    await user.click(screen.getByRole("treeitem", { name: /index\.ts/ }));
    expect(onValueChange).toHaveBeenCalledWith("src/index.ts");
  });

  it("支持 ghost 侧栏外观与 compact 紧凑密度", () => {
    const { container } = render(
      <Tree
        ariaLabel="侧栏目录"
        nodes={NODES}
        variant="ghost"
        density="compact"
        showGuides={false}
      />,
    );
    const root = container.querySelector('[data-slot="tree"]');
    expect(root?.getAttribute("data-variant")).toBe("ghost");
    expect(root?.getAttribute("data-density")).toBe("compact");
  });

  it("checkable 时渲染复选框，勾选分支级联到叶子并回报默认 leaf 策略", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn<(checked: string[]) => void>();

    render(
      <Tree
        ariaLabel="权限树"
        nodes={CHECK_TREE}
        checkable
        defaultExpanded={["read"]}
        onCheckedChange={onCheckedChange}
      />,
    );

    const readRow = screen.getByRole("treeitem", { name: /读取权限/ });
    expect(readRow.getAttribute("aria-checked")).toBe("false");
    await user.click(checkboxOf(readRow));

    expect(onCheckedChange).toHaveBeenCalledTimes(1);
    const reported = onCheckedChange.mock.calls[0]?.[0] ?? [];
    expect(reported).toHaveLength(2);
    expect(new Set(reported)).toEqual(new Set(["read/assets", "read/docs"]));
    expect(readRow.getAttribute("aria-checked")).toBe("true");
  });

  it("部分子项勾选时父项呈现 indeterminate 半选态", async () => {
    const user = userEvent.setup();

    render(<Tree ariaLabel="权限树" nodes={CHECK_TREE} checkable defaultExpanded={["read"]} />);

    const leafRow = screen.getByRole("treeitem", { name: /读取文档/ });
    await user.click(checkboxOf(leafRow));

    const readRow = screen.getByRole("treeitem", { name: /读取权限/ });
    expect(readRow.getAttribute("aria-checked")).toBe("mixed");
    expect(checkboxOf(readRow).hasAttribute("data-indeterminate")).toBe(true);
  });

  it("checkStrategy independent 时勾选分支不级联子项", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn<(checked: string[]) => void>();

    render(
      <Tree
        ariaLabel="权限树"
        nodes={CHECK_TREE}
        checkable
        checkStrategy="independent"
        defaultExpanded={["read"]}
        onCheckedChange={onCheckedChange}
      />,
    );

    const readRow = screen.getByRole("treeitem", { name: /读取权限/ });
    await user.click(checkboxOf(readRow));
    expect(onCheckedChange).toHaveBeenCalledWith(["read"]);
    expect(screen.getByRole("treeitem", { name: /读取文档/ }).getAttribute("aria-checked")).toBe(
      "false",
    );
  });

  it("受控 checked 时触发回调但不接管勾选状态", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn<(checked: string[]) => void>();

    render(
      <Tree
        ariaLabel="权限树"
        nodes={CHECK_TREE}
        checkable
        checked={[]}
        defaultExpanded={["read"]}
        onCheckedChange={onCheckedChange}
      />,
    );

    const writeRow = screen.getByRole("treeitem", { name: /写入权限/ });
    await user.click(checkboxOf(writeRow));
    expect(onCheckedChange).toHaveBeenCalledWith(["write"]);
    expect(writeRow.getAttribute("aria-checked")).toBe("false");
  });

  it("checkable 时空格键切换焦点项勾选", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn<(checked: string[]) => void>();

    render(
      <Tree ariaLabel="权限树" nodes={CHECK_TREE} checkable onCheckedChange={onCheckedChange} />,
    );

    const writeRow = screen.getByRole("treeitem", { name: /写入权限/ });
    writeRow.focus();
    await user.keyboard(" ");
    expect(onCheckedChange).toHaveBeenCalledWith(["write"]);
  });

  it("受控 expanded 时触发 onExpandedChange 但不接管展开状态", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn<(expanded: string[]) => void>();

    render(
      <Tree ariaLabel="项目文件" nodes={NODES} expanded={[]} onExpandedChange={onExpandedChange} />,
    );

    expect(screen.queryByRole("treeitem", { name: /index\.ts/ })).toBeNull();
    const srcRow = screen.getByRole("treeitem", { name: /src/ });
    srcRow.focus();
    await user.keyboard("{ArrowRight}");

    expect(onExpandedChange).toHaveBeenCalledWith(["src"]);
    expect(screen.queryByRole("treeitem", { name: /index\.ts/ })).toBeNull();
  });

  it("defaultExpanded 预设展开分支", () => {
    render(<Tree ariaLabel="项目文件" nodes={NODES} defaultExpanded={["src"]} />);
    expect(screen.getByRole("treeitem", { name: /index\.ts/ })).toBeTruthy();
  });

  it("hasChildren 分支展开时异步加载子节点，完成后渲染并缓存", async () => {
    const user = userEvent.setup();
    const libChildren: TreeNode[] = [
      { id: "lib/index.ts", label: "index.ts" },
      { id: "lib/utils.ts", label: "utils.ts" },
    ];
    let resolvePending: ((nodes: TreeNode[]) => void) | undefined;
    const loadChildren = vi.fn<(nodeId: string) => Promise<TreeNode[]>>(
      () =>
        new Promise<TreeNode[]>((resolve) => {
          resolvePending = resolve;
        }),
    );
    const lazyNodes: TreeNode[] = [{ id: "lib", label: "lib", hasChildren: true }];

    render(<Tree ariaLabel="懒加载树" nodes={lazyNodes} loadChildren={loadChildren} />);

    const libRow = screen.getByRole("treeitem", { name: /lib/ });
    expect(libRow.getAttribute("aria-expanded")).toBe("false");

    await user.click(libRow);
    expect(loadChildren).toHaveBeenCalledTimes(1);
    expect(libRow.getAttribute("aria-busy")).toBe("true");
    expect(libRow.hasAttribute("data-loading")).toBe(true);

    resolvePending?.(libChildren);
    expect(await screen.findByRole("treeitem", { name: /index\.ts/ })).toBeTruthy();
    expect(libRow.getAttribute("aria-busy")).toBeNull();
    expect(screen.getByRole("treeitem", { name: /utils\.ts/ })).toBeTruthy();

    libRow.focus();
    await user.keyboard("{ArrowLeft}");
    await user.keyboard("{ArrowRight}");
    // 折叠再展开命中内部缓存，不再重新加载
    expect(loadChildren).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("treeitem", { name: /index\.ts/ })).toBeTruthy();
  });

  it("加载失败显示行内错误提示，点击重试后恢复", async () => {
    const user = userEvent.setup();
    let attempt = 0;
    const loadChildren = vi.fn<() => Promise<TreeNode[]>>(() => {
      attempt += 1;
      return new Promise<TreeNode[]>((resolve, reject) => {
        if (attempt === 1) {
          setTimeout(() => reject(new Error("network")), 20);
        } else {
          setTimeout(() => resolve([{ id: "lib/index.ts", label: "index.ts" }]), 20);
        }
      });
    });
    const lazyNodes: TreeNode[] = [{ id: "lib", label: "lib", hasChildren: true }];

    render(<Tree ariaLabel="懒加载树" nodes={lazyNodes} loadChildren={loadChildren} />);
    const libRow = screen.getByRole("treeitem", { name: /lib/ });

    await user.click(libRow);
    expect(await screen.findByText("加载失败，点击重试")).toBeTruthy();
    expect(libRow.hasAttribute("data-failed")).toBe(true);

    await user.click(screen.getByText("加载失败，点击重试"));
    expect(loadChildren).toHaveBeenCalledTimes(2);
    expect(screen.queryByText("加载失败，点击重试")).toBeNull();
    expect(libRow.hasAttribute("data-failed")).toBe(false);

    expect(await screen.findByRole("treeitem", { name: /index\.ts/ })).toBeTruthy();
  });

  it("普通分支不触发 loadChildren", async () => {
    const user = userEvent.setup();
    const loadChildren = vi.fn<() => Promise<TreeNode[]>>(() => Promise.resolve([]));

    render(<Tree ariaLabel="项目文件" nodes={NODES} loadChildren={loadChildren} />);
    const srcRow = screen.getByRole("treeitem", { name: /src/ });
    srcRow.focus();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("treeitem", { name: /index\.ts/ })).toBeTruthy();
    expect(loadChildren).not.toHaveBeenCalled();
  });

  it("labels 覆盖默认名称与失败提示，失败行可用键盘重试且提示不是嵌套按钮", async () => {
    const user = userEvent.setup();
    const loadChildren = vi
      .fn<() => Promise<TreeNode[]>>()
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce([{ id: "lib/a.ts", label: "a.ts" }]);
    render(
      <Tree
        nodes={[{ id: "lib", label: "lib", hasChildren: true }]}
        loadChildren={loadChildren}
        labels={{ tree: "File tree", loadFailed: "Failed, retry" }}
      />,
    );
    expect(screen.getByRole("tree", { name: "File tree" })).toBeTruthy();
    const libRow = screen.getByRole("treeitem", { name: /lib/ });
    libRow.focus();
    await user.keyboard("{ArrowRight}");
    expect(await screen.findByText("Failed, retry")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();

    libRow.focus();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("treeitem", { name: /a\.ts/ })).toBeTruthy();
    expect(loadChildren).toHaveBeenCalledTimes(2);
  });

  it("支持 clean/classic 外观、节点 meta 元数据与空分支 labels.empty 展示", async () => {
    const user = userEvent.setup();
    const workspaceNodes: TreeNode[] = [
      {
        id: "prompts",
        label: "prompts",
        meta: "2",
        children: [{ id: "prompts/system.md", label: "system.md", meta: "2.1 KB" }],
      },
      { id: "memory", label: "memory", meta: "empty", children: [] },
    ];
    const { container } = render(
      <Tree
        ariaLabel="工作区目录"
        nodes={workspaceNodes}
        surface="classic"
        labels={{ empty: "这里还没有文件" }}
        defaultExpanded={["prompts"]}
      />,
    );
    const root = container.querySelector('[data-slot="tree"]');
    expect(root?.getAttribute("data-surface")).toBe("classic");
    expect(screen.getByText("2.1 KB")).toBeTruthy();

    const memoryRow = screen.getByRole("treeitem", { name: /memory/ });
    await user.click(memoryRow);
    expect(await screen.findByText("这里还没有文件")).toBeTruthy();
  });
});

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  type RepoAgent,
  type RepoFile,
  RepoMap,
  type RepoMapData,
  type RepoMapWeightMode,
} from "../../index.js";

afterEach(cleanup);

const FILES: RepoFile[] = [
  {
    path: "src/lib/auth.ts",
    lines: 320,
    tokens: 2900,
    edits: [{ agent: "auth", added: 64, removed: 12 }],
  },
  {
    path: "src/lib/session.ts",
    lines: 240,
    tokens: 2100,
    edits: [{ agent: "auth", added: 18, removed: 6 }],
  },
  {
    path: "src/components/LoginForm.tsx",
    lines: 210,
    tokens: 1850,
    edits: [{ agent: "ui", added: 36, removed: 14 }],
  },
  { path: "tests/auth.test.ts", lines: 180, tokens: 1400 },
];

const AGENTS: RepoAgent[] = [
  {
    id: "auth",
    name: "Auth Agent",
    file: "src/lib/session.ts",
    action: "edit",
    task: "更新令牌轮换",
  },
  {
    id: "ui",
    name: "UI Agent",
    file: "src/lib/session.ts",
    action: "edit",
    task: "同步登录会话类型",
  },
  {
    id: "test",
    name: "Test Agent",
    file: "tests/auth.test.ts",
    action: "read",
    task: "检查测试覆盖",
  },
];

const DATA: RepoMapData = { files: FILES, agents: AGENTS };

interface RawSnapshot {
  entries: { filePath: string; loc: number }[];
  workers: { key: string; displayName: string; activePath?: string }[];
}

describe("RepoMap", () => {
  it("渲染目录树图、变更统计、多智能体冲突警示与 Agent 筛选切换", () => {
    const { container } = render(
      <RepoMap title="acme/web" branch="feat/token-refresh" data={DATA} />,
    );

    expect(screen.getByText("acme/web")).toBeTruthy();
    expect(screen.getByText("feat/token-refresh")).toBeTruthy();
    expect(screen.getByTestId("repo-map-conflict").textContent).toContain("1 处冲突");

    const authBtn = screen.getByRole("button", { name: /^Auth Agent，涉及/ });
    fireEvent.click(authBtn);
    expect(authBtn.getAttribute("aria-pressed")).toBe("true");
    const loginTile = container.querySelector('[data-path="src/components/LoginForm.tsx"]');
    expect(loginTile?.getAttribute("data-dim")).toBe("true");

    fireEvent.click(authBtn);
    expect(authBtn.getAttribute("aria-pressed")).toBe("false");
    expect(loginTile?.getAttribute("data-dim")).toBeNull();
  });

  it("支持路径搜索、状态筛选、权重切换、目录下钻、文件详情栏与键盘游走", () => {
    const onSelectFile = vi.fn<(file: RepoFile) => void>();
    const { container } = render(
      <RepoMap
        surface="classic"
        data={DATA}
        searchable
        filterable
        weightModes={["lines", "churn", "tokens"]}
        depthOptions={[1, 2]}
        drillable
        inspectable
        onSelectFile={onSelectFile}
      />,
    );

    const searchInput = screen.getByPlaceholderText("筛选路径...");
    fireEvent.change(searchInput, { target: { value: "LoginForm" } });
    expect(
      container.querySelector('[data-path="tests/auth.test.ts"]')?.getAttribute("data-dim"),
    ).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "清空搜索" }));

    fireEvent.click(screen.getByRole("button", { name: "冲突" }));
    expect(
      container.querySelector('[data-path="src/lib/session.ts"]')?.getAttribute("data-dim"),
    ).toBeNull();
    expect(container.querySelector('[data-path="src/lib/auth.ts"]')?.getAttribute("data-dim")).toBe(
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "全部" }));

    fireEvent.click(screen.getByRole("button", { name: "Tokens" }));
    fireEvent.click(screen.getByRole("button", { name: "src/lib" }));
    expect(screen.getByRole("button", { name: /返回全仓/ })).toBeTruthy();

    const firstTile = container.querySelector<HTMLButtonElement>('[data-path="src/lib/auth.ts"]')!;
    fireEvent.click(firstTile);
    expect(onSelectFile).toHaveBeenCalledWith(FILES[0]);
    expect(screen.getByTestId("repo-map-inspector").textContent).toContain("src/lib/auth.ts");

    fireEvent.keyDown(firstTile, { key: "ArrowRight" });
    expect(document.activeElement?.getAttribute("data-path")).toBe("src/lib/session.ts");
  });

  it("支持 adapter 转换自有数据结构、formatValue 与 labels 覆盖", () => {
    const raw: RawSnapshot = {
      entries: [{ filePath: "pkg/core.ts", loc: 512 }],
      workers: [{ key: "bot", displayName: "Refactor Bot", activePath: "pkg/core.ts" }],
    };

    const { container } = render(
      <RepoMap
        title="Repository Map"
        data={raw}
        adapter={(source: RawSnapshot): RepoMapData => ({
          files: source.entries.map((entry) => ({ path: entry.filePath, lines: entry.loc })),
          agents: source.workers.map((worker) => ({
            id: worker.key,
            name: worker.displayName,
            file: worker.activePath,
            action: "edit",
          })),
        })}
        formatValue={(v) => `${v}u`}
        labels={{
          changedSummary: (changed, total) => `${changed} of ${total} changed`,
          linesUnit: (count) => `${count} LOC`,
        }}
        data-testid="repo-root"
      />,
    );

    const root = screen.getByTestId("repo-root");
    expect(root.hasAttribute("adapter")).toBe(false);
    expect(root.hasAttribute("labels")).toBe(false);
    expect(screen.getByText("0u of 1u changed")).toBeTruthy();
    const tile = container.querySelector('[data-path="pkg/core.ts"]');
    expect(tile?.getAttribute("aria-label")).toContain("512u LOC");
  });

  it("缺失数据时进入空态，并支持 loading / error 状态与 onRetry，标题栏保持可见", () => {
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<RepoMap title="acme/web" branch="main" />);

    expect(screen.getByText("acme/web")).toBeTruthy();
    expect(screen.getByText("main")).toBeTruthy();
    expect(screen.getByText("暂无数据")).toBeTruthy();

    rerender(<RepoMap title="acme/web" status="loading" labels={{ loading: "同步仓库中" }} />);
    expect(screen.getByText("acme/web")).toBeTruthy();
    expect(screen.getByText("同步仓库中")).toBeTruthy();

    rerender(
      <RepoMap
        title="acme/web"
        status="error"
        error="拉取文件树失败"
        onRetry={onRetry}
        labels={{ retry: "重新拉取" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("拉取文件树失败");
    fireEvent.click(screen.getByRole("button", { name: "重新拉取" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持受控 selectedAgent、weightMode 与 depth", () => {
    const onSelectedAgentChange = vi.fn<(id: string | null) => void>();
    const onWeightModeChange = vi.fn<(mode: RepoMapWeightMode) => void>();
    const onDepthChange = vi.fn<(depth: number) => void>();

    render(
      <RepoMap
        data={DATA}
        selectedAgent="auth"
        onSelectedAgentChange={onSelectedAgentChange}
        weightModes={["lines", "tokens"]}
        weightMode="lines"
        onWeightModeChange={onWeightModeChange}
        depthOptions={[1, 2]}
        depth={2}
        onDepthChange={onDepthChange}
      />,
    );

    const authBtn = screen.getByRole("button", { name: /^Auth Agent，涉及/ });
    expect(authBtn.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(authBtn);
    expect(onSelectedAgentChange).toHaveBeenCalledWith(null);

    fireEvent.click(screen.getByRole("button", { name: "Tokens" }));
    expect(onWeightModeChange).toHaveBeenCalledWith("tokens");

    fireEvent.click(screen.getByRole("button", { name: "1 级" }));
    expect(onDepthChange).toHaveBeenCalledWith(1);
  });
});

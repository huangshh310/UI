import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { type RepoAgent, type RepoFile, RepoMap } from "../../index.js";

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

describe("RepoMap", () => {
  it("渲染目录树图、变更统计、多智能体冲突警示与 Agent 筛选切换", () => {
    const { container } = render(
      <RepoMap title="acme/web" branch="feat/token-refresh" files={FILES} agents={AGENTS} />,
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
    const picked: string[] = [];
    const { container } = render(
      <RepoMap
        surface="classic"
        files={FILES}
        agents={AGENTS}
        searchable
        filterable
        weightModes={["lines", "churn", "tokens"]}
        depthOptions={[1, 2]}
        drillable
        inspectable
        onSelectFile={(f) => picked.push(f.path)}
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
    expect(picked).toEqual(["src/lib/auth.ts"]);
    expect(screen.getByTestId("repo-map-inspector").textContent).toContain("src/lib/auth.ts");

    fireEvent.keyDown(firstTile, { key: "ArrowRight" });
    expect(document.activeElement?.getAttribute("data-path")).toBe("src/lib/session.ts");
  });
});

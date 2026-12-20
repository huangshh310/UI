/**
 * ConflictRadar 的公开入口行为：数据渲染、adapter 转换、状态视图、方案选择、受控模式与合并回调。
 */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConflictRadar } from "../../index.js";
import type { ConflictRadarData, RadarAgent, RadarFile } from "../../index.js";

const AGENTS: RadarAgent[] = [
  {
    id: "checkout",
    name: "Checkout",
    model: "Atlas 5",
    branch: "fix/flaky-checkout",
    status: "done",
  },
  {
    id: "payments",
    name: "Payments v2",
    model: "Nova 2",
    branch: "chore/payments-v2",
    status: "done",
  },
  {
    id: "retries",
    name: "Retries",
    model: "Pulse 4",
    branch: "fix/retry-backoff",
    status: "running",
  },
];

const FILES: RadarFile[] = [
  {
    path: "src/checkout/payment.ts",
    edits: [
      { agentId: "checkout", lines: [40, 68], summary: "Waits for the charge to settle" },
      { agentId: "payments", lines: [52, 80], summary: "Confirms the intent once" },
      { agentId: "retries", lines: [44, 58], summary: "Wraps the charge in three retries" },
    ],
  },
  {
    path: "src/checkout/receipt.tsx",
    edits: [{ agentId: "checkout", lines: [12, 30] }],
  },
  {
    path: "tests/checkout.spec.ts",
    edits: [
      { agentId: "checkout", lines: [20, 44], summary: "Waits for the payment first" },
      { agentId: "retries", lines: [30, 52], summary: "Adds a case where two charges fail" },
    ],
  },
  {
    path: "src/lib/payments.ts",
    edits: [{ agentId: "payments", lines: [1, 120] }],
  },
];

const DATA: ConflictRadarData = { agents: AGENTS, files: FILES };

afterEach(cleanup);

describe("ConflictRadar", () => {
  it("渲染智能体列、文件行与冲突行的方案 radio group，未传 onMerge 时不渲染合并按钮", () => {
    render(<ConflictRadar data={DATA} />);

    expect(screen.getByRole("table", { name: "Files by agent" })).toBeTruthy();
    expect(screen.getAllByRole("columnheader").length).toBeGreaterThanOrEqual(4);
    expect(screen.getAllByRole("row")).toHaveLength(5);
    expect(
      screen.getByRole("button", { name: /Conflict:\s*src\/checkout\/payment.ts/ }),
    ).toBeTruthy();
    expect(
      screen.getByRole("radiogroup", { name: "Ways to settle src/checkout/payment.ts" }),
    ).toBeTruthy();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.queryByRole("button", { name: /conflicts to settle|Merge/ })).toBeNull();
  });

  it("选定方案后行变为 settled、显示 Kept 徽章并回调 onResolve 与 onResolvedChange", async () => {
    const user = userEvent.setup();
    const onResolve = vi.fn<(path: string, agentId: string) => void>();
    const onResolvedChange = vi.fn<(next: Record<string, string>) => void>();
    render(
      <ConflictRadar
        data={DATA}
        onResolve={onResolve}
        onResolvedChange={onResolvedChange}
        onMerge={vi.fn<(picks: Record<string, string>) => void>()}
      />,
    );

    expect(screen.getByRole("button", { name: "2 conflicts to settle" })).toBeTruthy();
    await user.click(screen.getByRole("radio", { name: /Confirms the intent once/ }));

    expect(onResolve).toHaveBeenCalledWith("src/checkout/payment.ts", "payments");
    expect(onResolvedChange).toHaveBeenCalledWith({ "src/checkout/payment.ts": "payments" });
    expect(
      (screen.getByRole("radio", { name: /Confirms the intent once/ }) as HTMLInputElement).checked,
    ).toBe(true);
    expect(
      within(
        screen.getByRole("radiogroup", { name: "Ways to settle src/checkout/payment.ts" }),
      ).getByText("Kept"),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: /Kept:\s*src\/checkout\/payment.ts/ })).toBeTruthy();
    expect(screen.getByText("Settled")).toBeTruthy();
  });

  it("全部冲突选定且智能体完成后 Merge 才可点击，不内部模拟成功，由外部 merged 控制已合并态", async () => {
    const user = userEvent.setup();
    const onMerge = vi.fn<(picks: Record<string, string>) => void>();
    const { rerender } = render(<ConflictRadar data={DATA} onMerge={onMerge} />);

    await user.click(screen.getByRole("radio", { name: /Waits for the charge to settle/ }));
    await user.click(screen.getByRole("button", { name: /Conflict:\s*tests\/checkout.spec.ts/ }));
    await user.click(screen.getByRole("radio", { name: /Adds a case where two charges fail/ }));

    const waiting = screen.getByRole("button", { name: "Waiting for 1 agent" });
    expect(waiting.hasAttribute("disabled")).toBe(true);

    const allDone: ConflictRadarData = {
      agents: AGENTS.map((a) => ({ ...a, status: "done" as const })),
      files: FILES,
    };
    rerender(<ConflictRadar data={allDone} onMerge={onMerge} />);

    const merge = screen.getByRole("button", { name: "Merge 3 branches" });
    expect(merge.hasAttribute("disabled")).toBe(false);
    await user.click(merge);

    expect(onMerge).toHaveBeenCalledWith({
      "src/checkout/payment.ts": "checkout",
      "tests/checkout.spec.ts": "retries",
    });
    expect(screen.getByRole("radiogroup")).toBeTruthy();

    rerender(<ConflictRadar data={allDone} onMerge={onMerge} merged />);
    expect(screen.getByRole("button", { name: "Merged" }).hasAttribute("disabled")).toBe(true);
    expect(screen.queryByRole("radiogroup")).toBeNull();
  });

  it("受控 resolved 与 focusedPath 直接决定展示与回调", () => {
    const onFocusedPathChange = vi.fn<(path: string | null) => void>();
    render(
      <ConflictRadar
        data={DATA}
        resolved={{ "src/checkout/payment.ts": "retries" }}
        focusedPath="src/checkout/payment.ts"
        onFocusedPathChange={onFocusedPathChange}
        onMerge={vi.fn<(picks: Record<string, string>) => void>()}
      />,
    );

    const settledRow = screen.getByRole("button", { name: /Kept:\s*src\/checkout\/payment.ts/ });
    expect(settledRow.getAttribute("aria-pressed")).toBe("true");
    expect(
      (screen.getByRole("radio", { name: /Wraps the charge in three retries/ }) as HTMLInputElement)
        .checked,
    ).toBe(true);
    expect(screen.getByRole("button", { name: "1 conflict to settle" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Conflict:\s*tests\/checkout.spec.ts/ }));
    expect(onFocusedPathChange).toHaveBeenCalledWith("tests/checkout.spec.ts");
  });

  it("支持 adapter 转换、labels 覆盖与空/加载/错误态与 onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    interface ApiBranchResponse {
      workers: { key: string; title: string }[];
      changes: { file: string; owner: string; start: number; end: number }[];
    }
    const raw: ApiBranchResponse = {
      workers: [
        { key: "a", title: "Alpha" },
        { key: "b", title: "Beta" },
      ],
      changes: [
        { file: "src/app.ts", owner: "a", start: 1, end: 20 },
        { file: "src/other.ts", owner: "b", start: 5, end: 10 },
      ],
    };
    const adapter = (src: ApiBranchResponse): ConflictRadarData => ({
      agents: src.workers.map((w) => ({ id: w.key, name: w.title, status: "done" })),
      files: src.changes.map((c) => ({
        path: c.file,
        edits: [{ agentId: c.owner, lines: [c.start, c.end] }],
      })),
    });

    const { rerender } = render(
      <ConflictRadar
        title="分支冲突监控"
        data={raw}
        adapter={adapter}
        labels={{
          table: "智能体文件矩阵",
          watching: (n) => `正在监听 ${n} 个智能体的重叠修改`,
        }}
      />,
    );

    expect(screen.getByRole("table", { name: "智能体文件矩阵" })).toBeTruthy();
    expect(screen.getByText("正在监听 2 个智能体的重叠修改")).toBeTruthy();

    rerender(
      <ConflictRadar title="分支冲突监控" status="loading" labels={{ loading: "拉取中" }} />,
    );
    expect(screen.getByText("分支冲突监控")).toBeTruthy();
    expect(screen.getByText("拉取中")).toBeTruthy();

    rerender(<ConflictRadar title="分支冲突监控" labels={{ empty: "暂无并行分支" }} />);
    expect(screen.getByText("暂无并行分支")).toBeTruthy();

    rerender(
      <ConflictRadar
        title="分支冲突监控"
        status="error"
        error="拉取分支状态失败"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("拉取分支状态失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

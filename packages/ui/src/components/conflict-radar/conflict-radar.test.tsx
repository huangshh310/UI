/**
 * ConflictRadar 的公开入口行为：冲突判定、方案选择、Merge 启用条件与受控 resolved。
 */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConflictRadar } from "../../index.js";
import type { RadarAgent, RadarFile } from "../../index.js";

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

afterEach(cleanup);

describe("ConflictRadar", () => {
  it("渲染智能体列、文件行与冲突行的方案 radio group", () => {
    render(<ConflictRadar agents={AGENTS} files={FILES} />);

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
    expect(screen.getByRole("button", { name: "2 conflicts to settle" })).toBeTruthy();
  });

  it("选定方案后行变为 settled、显示 Kept 徽章并回调 onResolve", async () => {
    const user = userEvent.setup();
    const onResolve = vi.fn<(path: string, agentId: string) => void>();
    render(<ConflictRadar agents={AGENTS} files={FILES} onResolve={onResolve} />);

    await user.click(screen.getByRole("radio", { name: /Confirms the intent once/ }));

    expect(onResolve).toHaveBeenCalledWith("src/checkout/payment.ts", "payments");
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

  it("全部冲突选定且智能体完成后 Merge 才可点击，点击后进入 Merged", async () => {
    const user = userEvent.setup();
    const onMerge = vi.fn<() => void>();
    const { rerender } = render(<ConflictRadar agents={AGENTS} files={FILES} onMerge={onMerge} />);

    await user.click(screen.getByRole("radio", { name: /Waits for the charge to settle/ }));
    await user.click(screen.getByRole("button", { name: /Conflict:\s*tests\/checkout.spec.ts/ }));
    await user.click(screen.getByRole("radio", { name: /Adds a case where two charges fail/ }));

    const waiting = screen.getByRole("button", { name: "Waiting for 1 agent" });
    expect(waiting.hasAttribute("disabled")).toBe(true);

    rerender(
      <ConflictRadar
        agents={AGENTS.map((a) => ({ ...a, status: "done" as const }))}
        files={FILES}
        onMerge={onMerge}
      />,
    );

    const merge = screen.getByRole("button", { name: "Merge 3 branches" });
    expect(merge.hasAttribute("disabled")).toBe(false);
    await user.click(merge);

    expect(onMerge).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Merged" }).hasAttribute("disabled")).toBe(true);
    expect(screen.queryByRole("radiogroup")).toBeNull();
  });

  it("受控 resolved 直接决定 settled 行与 Kept 徽章", () => {
    render(
      <ConflictRadar
        agents={AGENTS}
        files={FILES}
        resolved={{ "src/checkout/payment.ts": "retries" }}
      />,
    );

    const settledRow = screen.getByRole("button", { name: /Kept:\s*src\/checkout\/payment.ts/ });
    expect(settledRow).toBeTruthy();
    fireEvent.click(settledRow);
    expect(
      (screen.getByRole("radio", { name: /Wraps the charge in three retries/ }) as HTMLInputElement)
        .checked,
    ).toBe(true);
    expect(screen.getByRole("button", { name: "1 conflict to settle" })).toBeTruthy();
  });

  it("无重叠编辑时显示观察空态， clean 行不是按钮", () => {
    const clean: RadarFile[] = [
      { path: "src/a.ts", edits: [{ agentId: "checkout", lines: [1, 10] }] },
      { path: "src/b.ts", edits: [{ agentId: "payments", lines: [1, 10] }] },
    ];
    render(<ConflictRadar agents={AGENTS} files={clean} />);

    expect(screen.getByText("Watching 1 agent for overlaps")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /src\/a.ts/ })).toBeNull();
    expect(screen.getAllByRole("row")).toHaveLength(3);
  });
});

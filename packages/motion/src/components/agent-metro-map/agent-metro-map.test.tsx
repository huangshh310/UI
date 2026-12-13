import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentMetroMap, type MetroLine, type MetroStation } from "../../index.js";

const stations: MetroStation[] = [
  { id: "brief", label: "Brief", col: 0, row: 1 },
  { id: "split", label: "Split work", col: 1, row: 1 },
  { id: "code", label: "Write fix", col: 2, row: 0, detail: "修复核心逻辑" },
  { id: "review", label: "Review", col: 3, row: 1 },
  { id: "prod", label: "Production", col: 4, row: 1, status: "waiting", detail: "发布前人工审批" },
  { id: "bad", label: "Invalid", col: Number.NaN, row: 1 },
  { id: "brief", label: "Dup", col: 5, row: 1 },
];

const lines: MetroLine[] = [
  {
    id: "planner",
    name: "Planner",
    model: "Opus 5.5",
    stations: ["brief", "split", "review", "prod", "missing"],
    at: "review",
    status: "running",
  },
  {
    id: "coder",
    name: "Coder",
    model: "GPT-5.5 Codex",
    stations: ["split", "code", "review"],
    at: "nonexistent",
    status: "running",
  },
  { id: "empty", name: "Empty", stations: ["missing"] },
];

afterEach(cleanup);

describe("AgentMetroMap", () => {
  it("过滤非法站点与线路,正确展示换乘站与线路图例", () => {
    render(<AgentMetroMap title="Ship v2.4" stations={stations} lines={lines} />);
    expect(screen.getByRole("heading", { name: "Ship v2.4" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Planner.*Opus 5.5.*Review/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Coder.*Split work/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Empty/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Invalid/ })).toBeNull();
    expect(screen.getByRole("button", { name: /Review，换乘站.*列车在站/ })).toBeTruthy();
  });

  it("点击线路图例打开站点清单并在 Escape 后归还焦点", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(sel: unknown) => void>();
    render(
      <AgentMetroMap title="Ship v2.4" stations={stations} lines={lines} onSelect={onSelect} />,
    );
    const chip = screen.getByRole("button", { name: /^Coder/ });
    await user.click(chip);
    const dialog = screen.getByRole("dialog", { name: "Coder 线路详情" });
    expect(within(dialog).getByText("GPT-5.5 Codex")).toBeTruthy();
    expect(within(dialog).getByText("Write fix")).toBeTruthy();
    expect(onSelect).toHaveBeenLastCalledWith({ line: expect.objectContaining({ id: "coder" }) });
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(chip);
    expect(onSelect).toHaveBeenLastCalledWith(null);
  });

  it("待审批站点打开后自动聚焦批准按钮,批准或拒绝触发回调并关闭卡片", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn<(station: MetroStation) => void>();
    const onReject = vi.fn<(station: MetroStation) => void>();
    render(
      <AgentMetroMap
        title="Ship v2.4"
        stations={stations}
        lines={lines}
        onApprove={onApprove}
        onReject={onReject}
      />,
    );
    const prod = screen.getByRole("button", { name: /^Production.*待审批/ });
    await user.click(prod);
    const approve = screen.getByRole("button", { name: "批准" });
    expect(document.activeElement).toBe(approve);
    await user.click(approve);
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ id: "prod" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(prod);
    await user.click(screen.getByRole("button", { name: "拒绝" }));
    expect(onReject).toHaveBeenCalledWith(expect.objectContaining({ id: "prod" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

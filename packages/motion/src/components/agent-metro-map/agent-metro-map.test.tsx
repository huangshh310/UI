/** AgentMetroMap 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentMetroMap,
  type AgentMetroMapData,
  type MetroLine,
  type MetroSelection,
  type MetroStation,
} from "../../index.js";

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

const DATA: AgentMetroMapData = { stations, lines };

interface PipelineResponse {
  steps: { key: string; name: string; x: number; y: number }[];
  agents: { key: string; title: string; path: string[] }[];
}

afterEach(cleanup);

describe("AgentMetroMap", () => {
  it("过滤非法站点与线路,正确展示换乘站与线路图例", () => {
    render(<AgentMetroMap title="Ship v2.4" data={DATA} />);
    const panel = screen.getByRole("article", { name: "Ship v2.4" });
    expect(within(panel).getByRole("heading", { name: "Ship v2.4" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Planner.*Opus 5.5.*Review/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Coder.*Split work/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Empty/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Invalid/ })).toBeNull();
    expect(screen.getByRole("button", { name: /Review，换乘站.*列车在站/ })).toBeTruthy();
  });

  it("通过 adapter 把自有接口数据转换为站点与线路", () => {
    const response: PipelineResponse = {
      steps: [
        { key: "a", name: "Alpha", x: 0, y: 0 },
        { key: "b", name: "Beta", x: 1, y: 0 },
      ],
      agents: [{ key: "bot", title: "Bot", path: ["a", "b"] }],
    };
    render(
      <AgentMetroMap
        title="Adapter"
        data={response}
        adapter={(res: PipelineResponse) => ({
          stations: res.steps.map((s) => ({ id: s.key, label: s.name, col: s.x, row: s.y })),
          lines: res.agents.map((a) => ({ id: a.key, name: a.title, stations: a.path })),
        })}
      />,
    );
    expect(screen.getByRole("button", { name: /^Bot.*位于 Alpha，第 1 \/ 2 站/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Beta/ })).toBeTruthy();
  });

  it("缺少数据时展示空态，加载与错误态保留标题并支持重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<AgentMetroMap title="Ship" labels={{ empty: "还没有线路" }} />);
    expect(screen.getByText("还没有线路")).toBeTruthy();

    rerender(<AgentMetroMap title="Ship" status="loading" />);
    expect(screen.getByRole("article", { name: "Ship" }).getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("heading", { name: "Ship" })).toBeTruthy();

    rerender(
      <AgentMetroMap title="Ship" status="error" error="线路服务不可用" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("线路服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("点击线路图例打开详情并在 Escape 后归还焦点", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn<(sel: MetroSelection) => void>();
    render(<AgentMetroMap title="Ship v2.4" data={DATA} onSelectionChange={onSelectionChange} />);
    const chip = screen.getByRole("button", { name: /^Coder/ });
    await user.click(chip);
    const dialog = screen.getByRole("dialog", { name: "Coder 线路详情" });
    expect(within(dialog).getByText("GPT-5.5 Codex")).toBeTruthy();
    expect(within(dialog).getByText("Write fix")).toBeTruthy();
    expect(onSelectionChange).toHaveBeenLastCalledWith({
      line: expect.objectContaining({ id: "coder" }),
    });
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(chip);
    expect(onSelectionChange).toHaveBeenLastCalledWith(null);
  });

  it("受控 selection 由外部决定详情卡的开关", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn<(sel: MetroSelection) => void>();
    const { rerender } = render(
      <AgentMetroMap
        data={DATA}
        selection={{ station: stations[2]! }}
        onSelectionChange={onSelectionChange}
      />,
    );
    expect(screen.getByRole("dialog", { name: "Write fix 站点详情" })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(onSelectionChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole("dialog", { name: "Write fix 站点详情" })).toBeTruthy();

    rerender(<AgentMetroMap data={DATA} selection={null} onSelectionChange={onSelectionChange} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("待审批站点打开后聚焦批准按钮,批准或拒绝触发回调;文案可经 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn<(station: MetroStation) => void>();
    const onReject = vi.fn<(station: MetroStation) => void>();
    render(
      <AgentMetroMap
        data={DATA}
        labels={{ approve: "Approve", stateWaiting: "Pending" }}
        onApprove={onApprove}
        onReject={onReject}
      />,
    );
    const prod = screen.getByRole("button", { name: /^Production.*Pending/ });
    await user.click(prod);
    const approve = screen.getByRole("button", { name: "Approve" });
    expect(document.activeElement).toBe(approve);
    await user.click(approve);
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ id: "prod" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(prod);
    await user.click(screen.getByRole("button", { name: "拒绝" }));
    expect(onReject).toHaveBeenCalledWith(expect.objectContaining({ id: "prod" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("未提供审批回调时不渲染审批按钮", async () => {
    const user = userEvent.setup();
    render(<AgentMetroMap data={DATA} />);
    await user.click(screen.getByRole("button", { name: /^Production/ }));
    expect(screen.queryByRole("button", { name: "批准" })).toBeNull();
  });
});

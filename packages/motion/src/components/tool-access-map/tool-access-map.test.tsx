/** ToolAccessMap 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ToolAccessMap,
  type ToolAccessMapData,
  type ToolAccessReplayPayload,
} from "../../index.js";

const DATA: ToolAccessMapData = {
  tools: [
    { id: "gh", name: "GitHub" },
    { id: "slack", name: "Slack" },
  ],
  agents: [
    {
      id: "coder",
      name: "编码代理",
      model: "GPT-5",
      status: "running",
      task: "实现结账页面",
      tools: [
        {
          id: "gh",
          calls: [
            {
              id: "c1",
              status: "done",
              input: { repo: "app" },
              output: { ok: true },
              durationMs: 420,
            },
          ],
        },
      ],
    },
    { id: "writer", name: "文档代理", status: "done", tools: [{ id: "slack" }] },
  ],
};

interface PolicyApiResponse {
  registry: { key: string; title: string }[];
  workers: {
    uid: string;
    label: string;
    state: "running" | "done";
    grants: { toolKey: string }[];
  }[];
}

afterEach(cleanup);

const card = () => screen.getByRole("article", { name: "工具权限地图" });

describe("ToolAccessMap", () => {
  it("区分有权限与无权限工具，支持展开调用记录与带载荷的重放回调", async () => {
    const user = userEvent.setup();
    const onReplay = vi.fn<(payload: ToolAccessReplayPayload) => void>();
    render(<ToolAccessMap data={DATA} onReplay={onReplay} />);

    expect(within(card()).getByRole("button", { name: /Slack/ }).hasAttribute("disabled")).toBe(
      true,
    );
    await user.click(within(card()).getByRole("button", { name: /GitHub/ }));
    expect(within(card()).getByText("GitHub · 1 次调用")).toBeTruthy();

    await user.click(within(card()).getByRole("button", { name: "编辑输入" }));
    await user.click(within(card()).getByRole("button", { name: "重放调用" }));
    expect(onReplay).toHaveBeenCalledTimes(1);
    expect(onReplay).toHaveBeenCalledWith(
      expect.objectContaining({
        agent: expect.objectContaining({ id: "coder" }),
        tool: expect.objectContaining({ id: "gh" }),
        call: expect.objectContaining({ id: "c1" }),
      }),
    );
  });

  it("未提供 onReplay 时不渲染编辑与重放按钮", async () => {
    const user = userEvent.setup();
    render(<ToolAccessMap data={DATA} />);

    await user.click(within(card()).getByRole("button", { name: /GitHub/ }));
    expect(within(card()).queryByRole("button", { name: "编辑输入" })).toBeNull();
  });

  it("通过 adapter 转换自有数据结构并覆盖 labels 与 formatValue", () => {
    const api: PolicyApiResponse = {
      registry: [{ key: "sql", title: "SQL Runner" }],
      workers: [{ uid: "w1", label: "Analyst", state: "done", grants: [{ toolKey: "sql" }] }],
    };

    render(
      <ToolAccessMap
        title="Access Policy"
        data={api}
        adapter={(src: PolicyApiResponse) => ({
          tools: src.registry.map((t) => ({ id: t.key, name: t.title })),
          agents: src.workers.map((w) => ({
            id: w.uid,
            name: w.label,
            status: w.state,
            tools: w.grants.map((g) => ({ id: g.toolKey })),
          })),
        })}
        labels={{
          toolUncalled: "No invocations",
          statusDone: "Completed",
          summary: (allowed, total, calls) => `${allowed}/${total} tools · ${calls} calls`,
        }}
      />,
    );

    const panel = screen.getByRole("article", { name: "Access Policy" });
    expect(within(panel).getByText("1/1 tools · 0 calls")).toBeTruthy();
    expect(within(panel).getByText("Completed")).toBeTruthy();
    expect(within(panel).getByText("No invocations")).toBeTruthy();
  });

  it("支持空态、加载态、错误态与重试回调，并保持标题可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<ToolAccessMap labels={{ empty: "尚未配置代理权限" }} />);

    expect(within(card()).getByText("尚未配置代理权限")).toBeTruthy();

    rerender(<ToolAccessMap status="loading" />);
    expect(card().getAttribute("aria-busy")).toBe("true");
    expect(within(card()).getByText("工具权限地图")).toBeTruthy();

    rerender(<ToolAccessMap status="error" error="权限策略拉取失败" onRetry={onRetry} />);
    expect(within(card()).getByRole("alert").textContent).toContain("权限策略拉取失败");
    await user.click(within(card()).getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("代理切换同时支持非受控与受控模式", async () => {
    const user = userEvent.setup();
    const onAgentChange = vi.fn<(id: string) => void>();

    const { rerender } = render(
      <ToolAccessMap data={DATA} defaultAgent="coder" onAgentChange={onAgentChange} />,
    );
    await user.click(within(card()).getByRole("radio", { name: "文档代理" }));
    expect(
      within(card())
        .getByRole("button", { name: /GitHub/ })
        .hasAttribute("disabled"),
    ).toBe(true);

    rerender(<ToolAccessMap data={DATA} agent="coder" onAgentChange={onAgentChange} />);
    await user.click(within(card()).getByRole("radio", { name: "文档代理" }));
    expect(within(card()).getByRole("button", { name: /Slack/ }).hasAttribute("disabled")).toBe(
      true,
    );
    expect(onAgentChange).toHaveBeenCalledTimes(2);
    expect(onAgentChange).toHaveBeenLastCalledWith("writer");
  });
});

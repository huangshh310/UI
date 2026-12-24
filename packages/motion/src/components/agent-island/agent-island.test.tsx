import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  AgentIsland,
  type AgentIslandData,
  type IslandAgent,
  type IslandStep,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_AGENT: IslandAgent = {
  id: "session-fixer",
  name: "会话排查助手",
  color: "var(--ui-palette-blue)",
};

const SAMPLE_STEPS: readonly IslandStep[] = [
  { id: "s1", kind: "think", label: "思考退出登录异常" },
  { id: "s2", kind: "search", label: "检索“会话过期”", detail: "7 处命中" },
  { id: "s3", kind: "read", label: "读取 session.ts", detail: "212 行" },
  { id: "s4", kind: "edit", label: "编辑 session.ts", detail: "+12 −4" },
];

const SAMPLE_DATA: AgentIslandData = {
  agent: SAMPLE_AGENT,
  steps: SAMPLE_STEPS,
  runStatus: "working",
  progress: 0.65,
  elapsed: 13,
};

interface ExternalRunPayload {
  worker: { code: string; title: string };
  phase: "idle" | "working" | "paused" | "done";
  seconds: number;
  ratio: number;
  outcome?: string;
  history: readonly { key: string; action: IslandStep["kind"]; text: string; meta?: string }[];
}

describe("AgentIsland", () => {
  it("胶囊展示当前步骤、格式化耗时与进度环，点击后展开为 3 行固定高面板", () => {
    const { container } = render(<AgentIsland data={SAMPLE_DATA} />);

    const pill = screen.getByRole("button", {
      name: "会话排查助手：工作中，编辑 session.ts，耗时 0:13。展开步骤控制面板",
    });
    expect(pill.getAttribute("aria-expanded")).toBe("false");
    expect(within(pill).getByText("编辑 session.ts")).toBeTruthy();
    expect(within(pill).getByText("0:13")).toBeTruthy();

    const ring = container.querySelector('[data-slot="isl-progress-ring"]');
    expect(ring?.getAttribute("data-progress")).toBe("65");

    fireEvent.click(pill);

    const panel = screen.getByRole("group", { name: "会话排查助手" });
    const header = within(panel).getByRole("button", { name: /收起步骤控制面板/ });
    expect(header.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(header);

    const rows = container.querySelectorAll('[data-slot="isl-step-row"]');
    expect(rows).toHaveLength(3);
    expect(rows[0]?.textContent).toContain("检索“会话过期”");
    expect(rows[0]?.textContent).toContain("7 处命中");
    expect(rows[2]?.getAttribute("data-active")).toBe("true");
    expect(rows[2]?.textContent).toContain("编辑 session.ts");
    expect(container.querySelectorAll('[data-slot="isl-step-done"]')).toHaveLength(2);
    expect(container.querySelector('[data-slot="isl-step-icon"]')?.getAttribute("data-kind")).toBe(
      "edit",
    );
  });

  it("点击暂停、继续与停止按钮触发对应回调", () => {
    const pauseEvents: boolean[] = [];
    let stopCount = 0;

    const { rerender } = render(
      <AgentIsland
        data={SAMPLE_DATA}
        defaultOpen
        onPauseChange={(paused) => pauseEvents.push(paused)}
        onStop={() => {
          stopCount += 1;
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "暂停" }));
    expect(pauseEvents).toEqual([true]);

    rerender(
      <AgentIsland
        data={{ ...SAMPLE_DATA, runStatus: "paused" }}
        defaultOpen
        onPauseChange={(paused) => pauseEvents.push(paused)}
        onStop={() => {
          stopCount += 1;
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    expect(pauseEvents).toEqual([true, false]);

    fireEvent.click(screen.getByRole("button", { name: "停止" }));
    expect(stopCount).toBe(1);
  });

  it("按 Escape 收起面板并归还焦点至胶囊，外部点击同样收起面板", () => {
    const openHistory: boolean[] = [];
    render(
      <div>
        <button type="button">外部节点</button>
        <AgentIsland data={SAMPLE_DATA} onOpenChange={(next) => openHistory.push(next)} />
      </div>,
    );

    fireEvent.click(screen.getByRole("button", { name: /展开步骤控制面板/ }));
    expect(screen.getByRole("group", { name: "会话排查助手" })).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });

    const pill = screen.getByRole("button", { name: /展开步骤控制面板/ });
    expect(document.activeElement).toBe(pill);
    expect(openHistory).toEqual([true, false]);

    fireEvent.click(pill);
    expect(screen.getByRole("group", { name: "会话排查助手" })).toBeTruthy();
    fireEvent.pointerDown(screen.getByRole("button", { name: "外部节点" }));
    expect(screen.queryByRole("group", { name: "会话排查助手" })).toBeNull();
  });

  it("支持 done 完成摘要与 idle 态补足固定 3 行防跳动", () => {
    const { container, rerender } = render(
      <AgentIsland
        agent={SAMPLE_AGENT}
        steps={SAMPLE_STEPS}
        runStatus="done"
        elapsed={24}
        summary="已修复退出登录异常"
      />,
    );

    const pill = screen.getByRole("button", { name: /已修复退出登录异常/ });
    expect(within(pill).getByText("已修复退出登录异常")).toBeTruthy();
    expect(container.querySelector('[data-slot="isl-status-done"]')).toBeTruthy();

    rerender(<AgentIsland agent={SAMPLE_AGENT} steps={[]} runStatus="idle" open />);
    const list = container.querySelector('[data-slot="isl-steps"]');
    expect(list?.querySelectorAll("li")).toHaveLength(3);
    expect(screen.getByText("暂无执行步骤")).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="isl-step-spacer"]')).toHaveLength(2);
    expect(container.querySelector('[data-slot="isl-status-glyph"]')).toBeNull();
  });

  it("支持通过 adapter 映射外部负载，以及空态、加载态与错误态重试", () => {
    let retries = 0;
    const payload: ExternalRunPayload = {
      worker: { code: "ci-bot", title: "构建巡检助手" },
      phase: "working",
      seconds: 75,
      ratio: 0.4,
      history: [
        { key: "k1", action: "read", text: "读取构建日志", meta: "140 行" },
        { key: "k2", action: "run", text: "复现集成测试", meta: "12 通过" },
      ],
    };

    const { container, rerender } = render(
      <AgentIsland
        data={payload}
        adapter={(src) => ({
          agent: { id: src.worker.code, name: src.worker.title },
          runStatus: src.phase,
          elapsed: src.seconds,
          progress: src.ratio,
          summary: src.outcome,
          steps: src.history.map((item) => ({
            id: item.key,
            kind: item.action,
            label: item.text,
            detail: item.meta,
          })),
        })}
        defaultOpen
      />,
    );

    expect(screen.getByRole("group", { name: "构建巡检助手" })).toBeTruthy();
    expect(screen.getByText("1:15")).toBeTruthy();
    expect(screen.getByText("复现集成测试")).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="isl-step-spacer"]')).toHaveLength(1);

    rerender(<AgentIsland />);
    expect(screen.getByText("暂无灵动岛任务数据")).toBeTruthy();

    rerender(<AgentIsland status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <AgentIsland
        status="error"
        error="执行流订阅连接断开"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("执行流订阅连接断开");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});

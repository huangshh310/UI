import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MissionTimeline, type LaneTask, type MissionTimelineData } from "../../index.js";

afterEach(cleanup);

const MIN = 60_000;
const BASE_NOW = Date.UTC(2026, 11, 24, 2, 0, 0);

const SAMPLE_DATA: MissionTimelineData = {
  since: BASE_NOW - 45 * MIN,
  now: BASE_NOW,
  span: 30 * MIN,
  agents: [
    { id: "release-lead", name: "发布负责人", model: "旗舰推理 2.5" },
    { id: "researcher", name: "调研助手", model: "长文分析 2.4" },
    { id: "writer", name: "撰稿助手", model: "长文分析 2.4" },
    { id: "publisher", name: "发布助手", model: "轻量快思 2.1" },
    { id: "support-lead", name: "客服负责人", model: "旗舰推理 2.5" },
    { id: "billing", name: "账单助手", model: "轻量快思 2.1" },
    { id: "ops", name: "运维助手", model: "代码执行 2.2" },
  ],
  tasks: [
    {
      id: "t-rel-plan",
      agentId: "release-lead",
      title: "拆解发布清单",
      status: "done",
      start: BASE_NOW - 28 * MIN,
      end: BASE_NOW - 19 * MIN,
      handoffTo: "t-res-collect",
    },
    {
      id: "t-rel-watch",
      agentId: "release-lead",
      title: "汇总灰度指标",
      status: "running",
      start: BASE_NOW - 11 * MIN,
    },
    {
      id: "t-res-collect",
      agentId: "researcher",
      title: "归集变更记录",
      status: "done",
      start: BASE_NOW - 19 * MIN,
      end: BASE_NOW - 12 * MIN,
      handoffTo: "t-copy-draft",
    },
    {
      id: "t-res-verify",
      agentId: "researcher",
      title: "核验接口兼容",
      status: "running",
      start: BASE_NOW - 8 * MIN,
    },
    {
      id: "t-copy-draft",
      agentId: "writer",
      title: "起草更新日志",
      status: "done",
      start: BASE_NOW - 12 * MIN,
      end: BASE_NOW - 6 * MIN,
      handoffTo: "t-pub-gate",
    },
    {
      id: "t-copy-locale",
      agentId: "writer",
      title: "同步双语说明",
      status: "running",
      start: BASE_NOW - 5 * MIN,
    },
    {
      id: "t-pub-gate",
      agentId: "publisher",
      title: "生产通道放行审批",
      status: "waiting",
      start: BASE_NOW - 6 * MIN,
      ask: "是否推送到生产分发通道？",
    },
    {
      id: "t-sup-triage",
      agentId: "support-lead",
      title: "分流高优工单",
      status: "done",
      start: BASE_NOW - 26 * MIN,
      end: BASE_NOW - 16 * MIN,
      handoffTo: "t-bill-refund",
    },
    {
      id: "t-sup-reply",
      agentId: "support-lead",
      title: "起草客户回执",
      status: "running",
      start: BASE_NOW - 9 * MIN,
    },
    {
      id: "t-bill-refund",
      agentId: "billing",
      title: "重复扣款原路退回",
      status: "waiting",
      start: BASE_NOW - 15 * MIN,
      ask: "确认退回 3 笔重复扣款订单？",
    },
    {
      id: "t-ops-migrate",
      agentId: "ops",
      title: "分片索引热切换",
      status: "failed",
      start: BASE_NOW - 14 * MIN,
      end: BASE_NOW - 7 * MIN,
      ask: "分片 #4 锁等待超时，建议重跑。",
    },
  ],
  events: [
    { id: "ev-1", at: BASE_NOW - 35 * MIN, kind: "done", title: "集群基线巡检通过", agent: "ops" },
    {
      id: "ev-2",
      at: BASE_NOW - 15 * MIN,
      kind: "needs",
      title: "发现 3 笔重复扣款待确认",
      agent: "billing",
      taskId: "t-bill-refund",
    },
    {
      id: "ev-3",
      at: BASE_NOW - 7 * MIN,
      kind: "failed",
      title: "分片 #4 索引切换超时",
      agent: "ops",
      taskId: "t-ops-migrate",
    },
    {
      id: "ev-4",
      at: BASE_NOW - 6 * MIN,
      kind: "needs",
      title: "生产通道等待放行",
      agent: "publisher",
      taskId: "t-pub-gate",
    },
  ],
};

describe("MissionTimeline", () => {
  it("渲染初始 7 条泳道、3 张收件箱卡片与顶部四态计数", () => {
    const { container } = render(<MissionTimeline data={SAMPLE_DATA} now={BASE_NOW} />);

    expect(screen.getByRole("heading", { level: 2, name: "任务时间轴" })).toBeTruthy();
    expect(screen.getAllByRole("list").length).toBe(7);
    expect(container.querySelectorAll('[data-slot="mission-timeline-inbox-item"]').length).toBe(3);

    expect(screen.getByRole("radio", { name: /全部\s*7/ }).getAttribute("aria-checked")).toBe(
      "true",
    );
    expect(screen.getByRole("radio", { name: /运行中\s*4/ })).toBeTruthy();
    expect(screen.getByRole("radio", { name: /需你处理\s*3/ })).toBeTruthy();
    expect(screen.getByRole("radio", { name: /失败\s*1/ })).toBeTruthy();
  });

  it("支持顶部四态筛选切换、键盘方向键与空态展示", () => {
    const { container } = render(<MissionTimeline data={SAMPLE_DATA} now={BASE_NOW} />);

    const allRadio = screen.getByRole("radio", { name: /全部\s*7/ });
    fireEvent.keyDown(allRadio, { key: "ArrowRight" });
    expect(screen.getByRole("radio", { name: /运行中\s*4/ }).getAttribute("aria-checked")).toBe(
      "true",
    );
    expect(screen.getAllByRole("list").length).toBe(4);
    expect(screen.getByText("暂无待处理项")).toBeTruthy();

    fireEvent.keyDown(screen.getByRole("radio", { name: /运行中\s*4/ }), { key: "End" });
    expect(screen.getByRole("radio", { name: /失败\s*1/ }).getAttribute("aria-checked")).toBe(
      "true",
    );
    expect(screen.getAllByRole("list").length).toBe(1);
    expect(container.querySelectorAll('[data-slot="mission-timeline-inbox-item"]').length).toBe(1);

    fireEvent.keyDown(screen.getByRole("radio", { name: /失败\s*1/ }), { key: "Home" });
    expect(screen.getAllByRole("list").length).toBe(7);
  });

  it("收件箱支持展开批准、拒绝、重试同步更新计数与 Escape 折叠", () => {
    const approved: LaneTask[] = [];
    const rejected: LaneTask[] = [];
    const retried: LaneTask[] = [];
    const { container } = render(
      <MissionTimeline
        data={SAMPLE_DATA}
        now={BASE_NOW}
        onApprove={(task) => approved.push(task)}
        onReject={(task) => rejected.push(task)}
        onRetryTask={(task) => retried.push(task)}
      />,
    );

    const inbox = screen.getByRole("complementary", { name: "需你处理" });
    const billTrigger = within(inbox).getByRole("button", { name: /账单助手/ });
    const pubTrigger = within(inbox).getByRole("button", { name: /发布助手/ });
    expect(billTrigger.getAttribute("aria-expanded")).toBe("true");
    expect(pubTrigger.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(pubTrigger);
    expect(pubTrigger.getAttribute("aria-expanded")).toBe("true");
    expect(billTrigger.getAttribute("aria-expanded")).toBe("false");

    fireEvent.keyDown(pubTrigger, { key: "Escape" });
    expect(pubTrigger.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(billTrigger);
    fireEvent.click(within(inbox).getByRole("button", { name: "批准" }));
    expect(approved.map((t) => t.id)).toEqual(["t-bill-refund"]);
    expect(screen.getByRole("radio", { name: /运行中\s*5/ })).toBeTruthy();
    expect(screen.getByRole("radio", { name: /需你处理\s*2/ })).toBeTruthy();

    fireEvent.click(within(inbox).getByRole("button", { name: "拒绝" }));
    expect(rejected.map((t) => t.id)).toEqual(["t-pub-gate"]);
    expect(screen.getByRole("radio", { name: /失败\s*2/ })).toBeTruthy();

    const opsTrigger = within(inbox).getByRole("button", { name: /运维助手/ });
    expect(opsTrigger.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(within(inbox).getByRole("button", { name: "重试" }));
    expect(retried.map((t) => t.id)).toEqual(["t-ops-migrate"]);
    expect(screen.getByRole("radio", { name: /运行中\s*6/ })).toBeTruthy();
    expect(screen.getByRole("radio", { name: /失败\s*1/ })).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="mission-timeline-inbox-item"]').length).toBe(1);
  });

  it("离开期间曲线圆点悬停与聚焦显示深色提示气泡并高亮对应收件箱卡片", () => {
    const { container } = render(<MissionTimeline data={SAMPLE_DATA} now={BASE_NOW} />);

    const dot = screen.getByRole("button", { name: /生产通道等待放行/ });
    fireEvent.mouseEnter(dot);

    const tooltip = container.querySelector('[data-slot="mission-timeline-recap-tooltip"]');
    expect(tooltip?.textContent).toContain("生产通道等待放行");
    expect(tooltip?.textContent).toContain("发布助手");

    const pubCard = container.querySelector(
      '[data-slot="mission-timeline-inbox-item"][data-agent-id="publisher"]',
    );
    const opsCard = container.querySelector(
      '[data-slot="mission-timeline-inbox-item"][data-agent-id="ops"]',
    );
    expect(pubCard?.getAttribute("data-highlighted")).toBe("true");
    expect(opsCard?.getAttribute("data-dimmed")).toBe("true");

    fireEvent.mouseLeave(dot);
    expect(container.querySelector('[data-slot="mission-timeline-recap-tooltip"]')).toBeNull();
  });

  it("支持 adapter 外部数据转换以及加载、空态与错误重试", () => {
    let retryCount = 0;
    const { rerender } = render(
      <MissionTimeline
        data={{ boardName: "外部任务编排", snapshot: SAMPLE_DATA }}
        adapter={(raw) => ({ ...raw.snapshot, title: raw.boardName })}
        now={BASE_NOW}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "外部任务编排" })).toBeTruthy();

    rerender(<MissionTimeline data={undefined} status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <MissionTimeline
        data={undefined}
        status="error"
        error="时间轴事件流连接超时"
        onRetry={() => {
          retryCount += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("时间轴事件流连接超时");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retryCount).toBe(1);
  });
});

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  MissionControl,
  type FleetAction,
  type MissionControlAgent,
  type MissionControlData,
} from "../../index.js";

afterEach(cleanup);

const FIXED_NOW = new Date(2026, 11, 24, 14, 45, 0).getTime();
const SINCE = FIXED_NOW - 45 * 60_000;

const SAMPLE_DATA: MissionControlData = {
  title: "发布与运维总控台",
  since: SINCE,
  until: FIXED_NOW,
  agents: [
    {
      id: "release-lead",
      name: "发布负责人",
      model: "旗舰推理",
      task: "协调 v2.4 结账修复发布",
      status: "running",
      cost: 1.42,
      started: FIXED_NOW - 42 * 60_000,
      children: [
        {
          id: "researcher",
          name: "调研助手",
          task: "排查结账接口超时链路",
          status: "done",
          cost: 0.36,
          started: FIXED_NOW - 41 * 60_000,
          ended: FIXED_NOW - 28 * 60_000,
        },
        {
          id: "writer",
          name: "撰稿助手",
          task: "整理变更说明与回滚步骤",
          status: "running",
          cost: 0.48,
          started: FIXED_NOW - 24 * 60_000,
        },
        {
          id: "publisher",
          name: "发布助手",
          task: "提交结账修复补丁并触发上线",
          ask: "合并结账修复补丁",
          status: "waiting",
          cost: 0.54,
          started: FIXED_NOW - 18 * 60_000,
          waitingSince: FIXED_NOW - 8 * 60_000 - 24_000,
        },
      ],
    },
    {
      id: "support-lead",
      name: "客服负责人",
      model: "均衡协作",
      task: "跟进本时段高优账单工单",
      status: "running",
      cost: 0.85,
      started: FIXED_NOW - 35 * 60_000,
      children: [
        {
          id: "billing-agent",
          name: "账单助手",
          task: "处理星辰科技退款申请",
          error: "向星辰科技退款 $240 失败",
          status: "failed",
          cost: 0.31,
          started: FIXED_NOW - 16 * 60_000,
          ended: FIXED_NOW - 6 * 60_000,
        },
      ],
    },
    {
      id: "ops-agent",
      name: "运维助手",
      model: "安全策略",
      task: "执行生产环境密钥轮换计划",
      ask: "轮换生产环境账单密钥",
      status: "waiting",
      cost: 0.62,
      started: FIXED_NOW - 22 * 60_000,
      waitingSince: FIXED_NOW - 4 * 60_000 - 12_000,
    },
  ],
  events: [
    {
      id: "ev-1",
      at: FIXED_NOW - 36 * 60_000,
      title: "完成结账链路日志采样",
      kind: "done",
      agent: "researcher",
      count: 3,
    },
    {
      id: "ev-2",
      at: FIXED_NOW - 22 * 60_000,
      title: "起草回滚预案文档",
      kind: "done",
      agent: "writer",
      count: 2,
    },
    {
      id: "ev-3",
      at: FIXED_NOW - 12 * 60_000,
      title: "请求批准合并结账修复补丁",
      kind: "needs",
      agent: "publisher",
      count: 2,
    },
    {
      id: "ev-4",
      at: FIXED_NOW - 6 * 60_000,
      title: "向星辰科技退款 $240 失败",
      kind: "failed",
      agent: "billing-agent",
      count: 1,
    },
    {
      id: "ev-5",
      at: FIXED_NOW - 4 * 60_000,
      title: "请求批准轮换生产环境账单密钥",
      kind: "needs",
      agent: "ops-agent",
      count: 2,
    },
  ],
};

function getRadioByFilter(labelPrefix: string) {
  return screen.getByRole("radio", { name: new RegExp(`^${labelPrefix}`) });
}

describe("MissionControl", () => {
  it("初始完整渲染三区内容与四态统计计数", () => {
    render(<MissionControl data={SAMPLE_DATA} now={FIXED_NOW} label="测试总控台" />);

    expect(screen.getByRole("region", { name: "测试总控台" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "发布与运维总控台" })).toBeTruthy();
    expect(getRadioByFilter("全部").textContent).toContain("7");
    expect(getRadioByFilter("运行中").textContent).toContain("3");
    expect(getRadioByFilter("需你处理").textContent).toContain("3");
    expect(getRadioByFilter("失败").textContent).toContain("1");

    expect(screen.getByText("离开期间动态")).toBeTruthy();
    expect(screen.getByText("自 14:00 起")).toBeTruthy();
    expect(screen.getByText("45 分钟")).toBeTruthy();

    const inbox = screen.getByRole("complementary", { name: "需你处理" });
    expect(within(inbox).getByText("合并结账修复补丁")).toBeTruthy();
    expect(within(inbox).getByText("向星辰科技退款 $240 失败")).toBeTruthy();
    expect(within(inbox).getByText("轮换生产环境账单密钥")).toBeTruthy();
    expect(within(inbox).getByText("等待你确认 · 8m 24s")).toBeTruthy();
    expect(within(inbox).getByText("执行失败")).toBeTruthy();
  });

  it("筛选胶囊支持点击与键盘三区联动并在运行中筛选时保持空收件箱高度", () => {
    render(<MissionControl data={SAMPLE_DATA} now={FIXED_NOW} />);

    const allRadio = getRadioByFilter("全部");
    fireEvent.keyDown(allRadio, { key: "ArrowRight" });
    expect(getRadioByFilter("运行中").getAttribute("aria-checked")).toBe("true");

    const inbox = screen.getByRole("complementary", { name: "需你处理" });
    expect(inbox.className).toContain("min-h-[304px]");
    expect(within(inbox).getByText("暂无待处理项")).toBeTruthy();

    fireEvent.click(getRadioByFilter("失败"));
    expect(within(inbox).getByText("向星辰科技退款 $240 失败")).toBeTruthy();
    expect(within(inbox).queryByText("合并结账修复补丁")).toBeNull();

    fireEvent.click(getRadioByFilter("全部"));
    expect(within(inbox).getByText("合并结账修复补丁")).toBeTruthy();
  });

  it("点击收件箱卡片单手风琴展开、支持 Escape 折叠并实时同步批准拒绝重试计数", () => {
    const resolved: [string, FleetAction][] = [];
    const handleResolve = (agent: MissionControlAgent, action: FleetAction) => {
      resolved.push([agent.id, action]);
    };
    render(<MissionControl data={SAMPLE_DATA} now={FIXED_NOW} onResolve={handleResolve} />);

    const inbox = screen.getByRole("complementary", { name: "需你处理" });
    const publisherBtn = within(inbox).getByRole("button", { name: /发布助手/ });
    fireEvent.click(publisherBtn);
    expect(publisherBtn.getAttribute("aria-expanded")).toBe("true");
    expect(within(inbox).getByRole("button", { name: "批准" })).toBeTruthy();

    fireEvent.keyDown(publisherBtn, { key: "Escape" });
    expect(publisherBtn.getAttribute("aria-expanded")).toBe("false");
    expect(within(inbox).queryByRole("button", { name: "批准" })).toBeNull();

    fireEvent.click(publisherBtn);
    fireEvent.click(within(inbox).getByRole("button", { name: "批准" }));
    expect(getRadioByFilter("运行中").textContent).toContain("4");
    expect(getRadioByFilter("需你处理").textContent).toContain("2");

    fireEvent.click(within(inbox).getByRole("button", { name: /运维助手/ }));
    fireEvent.click(within(inbox).getByRole("button", { name: "拒绝" }));
    expect(getRadioByFilter("失败").textContent).toContain("2");

    fireEvent.click(within(inbox).getByRole("button", { name: /账单助手/ }));
    fireEvent.click(within(inbox).getByRole("button", { name: "重试" }));
    expect(getRadioByFilter("失败").textContent).toContain("1");
    expect(getRadioByFilter("运行中").textContent).toContain("5");

    expect(resolved).toEqual([
      ["publisher", "approve"],
      ["ops-agent", "reject"],
      ["billing-agent", "retry"],
    ]);
  });

  it("悬停活动曲线圆点时显示深色时间气泡并高亮收件箱对应卡片", () => {
    render(<MissionControl data={SAMPLE_DATA} now={FIXED_NOW} />);

    const dot = screen.getByRole("button", { name: /14:33 · 请求批准合并结账修复补丁/ });
    fireEvent.mouseEnter(dot);
    expect(screen.getByText("14:33 · 请求批准合并结账修复补丁")).toBeTruthy();

    const inbox = screen.getByRole("complementary", { name: "需你处理" });
    const matchedCard = inbox.querySelector('[data-agent-id="publisher"]');
    expect(matchedCard?.getAttribute("data-highlighted")).toBe("true");

    fireEvent.mouseLeave(dot);
    expect(screen.queryByText("14:33 · 请求批准合并结账修复补丁")).toBeNull();
  });

  it("支持通过 adapter 映射外部数据并在错误态触发重试回调", () => {
    let retryClicks = 0;
    const handleRetry = () => {
      retryClicks += 1;
    };

    const { rerender } = render(
      <MissionControl
        data={{ cluster: "华东发布集群", snapshot: SAMPLE_DATA }}
        adapter={(raw) => ({ ...raw.snapshot, title: raw.cluster })}
        now={FIXED_NOW}
      />,
    );
    expect(screen.getByRole("heading", { name: "华东发布集群" })).toBeTruthy();

    rerender(
      <MissionControl
        data={undefined}
        status="error"
        error="多智能体调度总线连接超时"
        onRetry={handleRetry}
      />,
    );
    expect(screen.getByText("多智能体调度总线连接超时")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retryClicks).toBe(1);
  });
});

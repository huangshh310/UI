import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import {
  AgentTaskQueue,
  type AgentTaskQueueData,
  type TaskQueueAgent,
  type TaskQueueJob,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_AGENT: TaskQueueAgent = {
  id: "lumen-ops",
  name: "流光助手",
  color: "var(--ui-palette-blue)",
};

const SAMPLE_JOBS: readonly TaskQueueJob[] = [
  {
    id: "job-1",
    title: "取消季度订阅并保留归档",
    description: "在当前周期结束后停用订阅，保留历史数据并发送回执。",
    icon: "credit-card",
    progress: 0.45,
    durationSec: 22,
    toolCount: 3,
  },
  {
    id: "job-2",
    title: "核对重复扣款账单 #4821",
    description: "比对网关回调与财务流水，确认是否存在重复扣款。",
    icon: "file",
    durationSec: 35,
    toolCount: 4,
  },
  {
    id: "job-3",
    title: "处理企业席位扩容申请",
    description: "为华东研发团队新增 25 个并发席位并刷新配额。",
    icon: "package",
    durationSec: 48,
    toolCount: 2,
  },
  {
    id: "job-4",
    title: "导出年度合规审计报告",
    description: "汇总近四个季度权限变更与操作日志并打包签名。",
    icon: "shield",
    durationSec: 65,
    toolCount: 5,
  },
];

const SAMPLE_DATA: AgentTaskQueueData = {
  agent: SAMPLE_AGENT,
  jobs: SAMPLE_JOBS,
  completedToday: 11,
};

function InteractiveQueueHarness({
  initialJobs = SAMPLE_JOBS,
  onHoldChange,
  onJobsSnapshot,
}: {
  initialJobs?: readonly TaskQueueJob[];
  onHoldChange?: (held: boolean) => void;
  onJobsSnapshot?: (jobs: readonly TaskQueueJob[]) => void;
}) {
  const [jobs, setJobs] = useState<readonly TaskQueueJob[]>(initialJobs);
  return (
    <AgentTaskQueue
      agent={SAMPLE_AGENT}
      jobs={jobs}
      completedToday={11}
      onJobsChange={(next) => {
        setJobs(next);
        onJobsSnapshot?.(next);
      }}
      onHoldChange={onHoldChange}
    />
  );
}

interface ExternalQueuePayload {
  worker: { uid: string; label: string };
  finishedCount: number;
  items: readonly {
    key: string;
    heading: string;
    detail: string;
    ratio?: number;
    seconds?: number;
    calls?: number;
  }[];
}

describe("AgentTaskQueue", () => {
  it("默认以三层叠卡渲染首卡内容并隐藏后层卡片内部信息", () => {
    const { container } = render(<AgentTaskQueue data={SAMPLE_DATA} />);

    expect(screen.getByRole("heading", { level: 3, name: "流光助手" })).toBeTruthy();
    expect(
      container.querySelector('[data-slot="atq-waiting-count"]')?.getAttribute("data-value"),
    ).toBe("3");
    expect(
      container.querySelector('[data-slot="atq-done-count"]')?.getAttribute("data-value"),
    ).toBe("11");

    const cards = container.querySelectorAll('[data-slot="atq-card"]');
    expect(cards).toHaveLength(4);
    expect(cards[0]?.getAttribute("data-hidden-stack")).toBe("false");
    expect(cards[1]?.getAttribute("data-hidden-stack")).toBe("true");
    expect(cards[2]?.getAttribute("data-hidden-stack")).toBe("true");

    const inners = container.querySelectorAll('[data-slot="atq-card-inner"]');
    expect(inners[0]?.getAttribute("aria-hidden")).toBeNull();
    expect(inners[1]?.getAttribute("aria-hidden")).toBe("true");
    expect(inners[2]?.getAttribute("aria-hidden")).toBe("true");

    expect(screen.getByText("取消季度订阅并保留归档")).toBeTruthy();
    expect(screen.getByText("执行中")).toBeTruthy();
    expect(screen.getByText("22s")).toBeTruthy();
    expect(screen.getByText("串行逐项执行")).toBeTruthy();
  });

  it("点击展开全部切换为完整列表并显示收起叠卡", () => {
    const openEvents: boolean[] = [];
    const { container } = render(
      <AgentTaskQueue data={SAMPLE_DATA} onOpenChange={(next) => openEvents.push(next)} />,
    );

    const expandBtn = screen.getByRole("button", { name: "展开全部" });
    expect(expandBtn.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(expandBtn);

    const collapseBtn = screen.getByRole("button", { name: "收起叠卡" });
    expect(collapseBtn.getAttribute("aria-expanded")).toBe("true");
    expect(
      container.querySelector('[data-slot="agent-task-queue"]')?.getAttribute("data-open"),
    ).toBe("true");
    expect(screen.getByText("下一项")).toBeTruthy();
    expect(screen.getByText("排队中 · #2")).toBeTruthy();
    expect(screen.getByText("排队中 · #3")).toBeTruthy();

    fireEvent.click(collapseBtn);
    expect(screen.getByRole("button", { name: "展开全部" })).toBeTruthy();
    expect(openEvents).toEqual([true, false]);
  });

  it("展开后对第 3 项点击优先执行重排至第 2 项，点击移除删除排队任务并递减等待计数", async () => {
    let latestIds: string[] = [];
    const { container } = render(
      <InteractiveQueueHarness onJobsSnapshot={(next) => (latestIds = next.map((j) => j.id))} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "展开全部" }));

    const cardsBefore = container.querySelectorAll<HTMLElement>('[data-slot="atq-card"]');
    const thirdCard = cardsBefore[2]!;
    expect(thirdCard.textContent).toContain("处理企业席位扩容申请");

    fireEvent.click(within(thirdCard).getByRole("button", { name: "优先执行" }));
    expect(latestIds).toEqual(["job-1", "job-3", "job-2", "job-4"]);

    const cardsAfter = container.querySelectorAll<HTMLElement>('[data-slot="atq-card"]');
    expect(cardsAfter[1]?.textContent).toContain("处理企业席位扩容申请");
    expect(cardsAfter[1]?.textContent).toContain("下一项");
    expect(cardsAfter[2]?.textContent).toContain("核对重复扣款账单 #4821");

    fireEvent.click(within(cardsAfter[1]!).getByRole("button", { name: "移除" }));

    expect(latestIds).toEqual(["job-1", "job-2", "job-4"]);
    expect(
      container.querySelector('[data-slot="atq-waiting-count"]')?.getAttribute("data-value"),
    ).toBe("2");
    await waitFor(() => {
      expect(screen.queryByText("处理企业席位扩容申请")).toBeNull();
    });
  });

  it("展开后悬停列表触发 onHoldChange(true) 并显示浏览时已暂停", () => {
    const holdEvents: boolean[] = [];
    render(<InteractiveQueueHarness onHoldChange={(held) => holdEvents.push(held)} />);

    fireEvent.click(screen.getByRole("button", { name: "展开全部" }));
    const list = screen.getByRole("list", { name: "智能体任务列表" });

    fireEvent.mouseEnter(list);
    expect(holdEvents).toEqual([true]);
    expect(screen.getByText("浏览时已暂停")).toBeTruthy();

    fireEvent.mouseLeave(list);
    expect(holdEvents).toEqual([true, false]);
    expect(screen.getByText("串行逐项执行")).toBeTruthy();
  });

  it("等待项为 0 时隐藏展开按钮，且进度达到 100% 时显示已完成", () => {
    const singleDoneJob: readonly TaskQueueJob[] = [{ ...SAMPLE_JOBS[0]!, progress: 1 }];
    const { container } = render(
      <AgentTaskQueue agent={SAMPLE_AGENT} jobs={singleDoneJob} completedToday={12} />,
    );

    expect(screen.queryByRole("button", { name: "展开全部" })).toBeNull();
    expect(screen.queryByRole("button", { name: "收起叠卡" })).toBeNull();
    expect(
      container.querySelector('[data-slot="atq-waiting-count"]')?.getAttribute("data-value"),
    ).toBe("0");
    expect(screen.getByText("已完成")).toBeTruthy();
    expect(container.querySelector('[data-slot="atq-progress-done"]')).toBeTruthy();
  });

  it("支持通过 adapter 映射外部负载，并正确处理加载、空态与错误态重试", () => {
    let retries = 0;
    const payload: ExternalQueuePayload = {
      worker: { uid: "billing-bot", label: "账务巡检助手" },
      finishedCount: 8,
      items: [
        {
          key: "ext-1",
          heading: "核对重复扣款账单 #4821",
          detail: "核验交易流水并生成冲正建议。",
          ratio: 0.6,
          seconds: 18,
          calls: 2,
        },
        {
          key: "ext-2",
          heading: "导出年度合规审计报告",
          detail: "导出近四个季度权限变更清单。",
          seconds: 40,
          calls: 4,
        },
      ],
    };

    const { rerender } = render(
      <AgentTaskQueue
        data={payload}
        adapter={(src) => ({
          agent: { id: src.worker.uid, name: src.worker.label },
          completedToday: src.finishedCount,
          jobs: src.items.map((item) => ({
            id: item.key,
            title: item.heading,
            description: item.detail,
            progress: item.ratio,
            durationSec: item.seconds,
            toolCount: item.calls,
          })),
        })}
      />,
    );

    expect(screen.getByRole("heading", { level: 3, name: "账务巡检助手" })).toBeTruthy();
    expect(screen.getByText("核对重复扣款账单 #4821")).toBeTruthy();

    rerender(<AgentTaskQueue />);
    expect(screen.getByText("暂无排队任务")).toBeTruthy();

    rerender(<AgentTaskQueue status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <AgentTaskQueue
        status="error"
        error="任务队列同步通道中断"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("任务队列同步通道中断");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});

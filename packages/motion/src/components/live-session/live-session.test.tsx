import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LiveSession, type LiveSessionData, type LiveSessionProps } from "../../index.js";

type SentPayload = Parameters<NonNullable<LiveSessionProps["onSend"]>>[0];

afterEach(cleanup);

const SESSION_DATA: LiveSessionData = {
  task: "本周五前上线新版定价页",
  leadAgent: "编排器",
  runState: "running",
  agents: [
    { id: "orchestrator", name: "编排器", model: "旗舰编排模型" },
    { id: "researcher", name: "调研员", model: "高速检索模型" },
    { id: "writer", name: "撰稿员", model: "长文本创作模型" },
  ],
  messages: [
    {
      id: "m-brief",
      from: "you",
      to: "orchestrator",
      kind: "ask",
      text: "请在本周五前上线新版定价页，保留免费版并支持按席位计费。",
      at: "14:02",
    },
    {
      id: "m-spawn",
      from: "orchestrator",
      to: "researcher",
      kind: "spawn",
      text: "梳理行业按席位定阶方案与免费版配额限制。",
    },
    {
      id: "m-report",
      from: "researcher",
      to: "orchestrator",
      kind: "share",
      text: "三家主流协作产品的单席月费集中在 ¥70–¥120 区间。",
      at: "14:04",
      attachments: [{ label: "pricing-table.csv", kind: "table", meta: "3 条对比记录" }],
    },
  ],
  steps: [
    { id: "s1", title: "拆解发布目标", status: "done", duration: "18s", agent: "orchestrator" },
    { id: "s2", title: "调研竞品定价", status: "done", duration: "42s", agent: "researcher" },
    { id: "s3", title: "撰写定价页文案", status: "active", agent: "writer" },
  ],
  context: {
    limit: 200_000,
    model: "session-pro-200k",
    parts: [
      { id: "system", label: "系统指令", tokens: 6_000, locked: true },
      { id: "conversation", label: "多方对话", tokens: 44_000, compact: true },
    ],
  },
};

describe("LiveSession", () => {
  it("同时渲染左侧多智能体对话流、右上团队计划与右下共享上下文卡片", () => {
    render(<LiveSession data={SESSION_DATA} live />);

    expect(screen.getByRole("region", { name: "本周五前上线新版定价页" })).toBeTruthy();
    expect(screen.getByRole("log")).toBeTruthy();
    expect(screen.getByText("三家主流协作产品的单席月费集中在 ¥70–¥120 区间。")).toBeTruthy();
    expect(screen.getByText("团队计划")).toBeTruthy();
    expect(screen.getByRole("list", { name: "执行计划" })).toBeTruthy();
    expect(screen.getByText("共享上下文")).toBeTruthy();
    expect(screen.getByText("session-pro-200k")).toBeTruthy();
  });

  it("点击左侧智能体标签聚焦时同步弱化右侧非该智能体负责的计划步骤", () => {
    render(<LiveSession data={SESSION_DATA} />);

    const toolbar = screen.getByRole("toolbar");
    const researcherTab = within(toolbar).getByRole("button", { name: "调研员" });
    fireEvent.click(researcherTab);

    const plan = screen.getByRole("list", { name: "执行计划" });
    const stepOrchestrator = within(plan).getByText("拆解发布目标").closest("li");
    const stepResearcher = within(plan).getByText("调研竞品定价").closest("li");
    const stepWriter = within(plan).getByText("撰写定价页文案").closest("li");

    expect(stepOrchestrator?.className).toContain("opacity-35");
    expect(stepResearcher?.className).not.toContain("opacity-35");
    expect(stepWriter?.className).toContain("opacity-35");

    fireEvent.click(researcherTab);
    expect(stepOrchestrator?.className).not.toContain("opacity-35");
    expect(stepWriter?.className).not.toContain("opacity-35");
  });

  it("发送消息后立即追加用户气泡、回调 onSend、落定智能体回复并增长上下文用量", async () => {
    const sent: SentPayload[] = [];
    render(
      <LiveSession
        data={SESSION_DATA}
        replyDelayMs={15}
        onSend={(payload) => {
          sent.push(payload);
        }}
      />,
    );

    expect(screen.getByText("50K")).toBeTruthy();
    const input = screen.getByRole("textbox", { name: "消息" });
    fireEvent.change(input, { target: { value: "请确认专业版按席位价格并同步团队" } });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));

    expect(sent).toHaveLength(1);
    expect(sent[0]?.text).toBe("请确认专业版按席位价格并同步团队");
    expect(screen.getByText("请确认专业版按席位价格并同步团队")).toBeTruthy();

    await waitFor(() => {
      expect(
        screen.getByText("已收到确认，团队计划已进入下一阶段，工程师同步启动组件搭建与联调。"),
      ).toBeTruthy();
      expect(screen.queryByText("50K")).toBeNull();
    });
  });

  it("支持 adapter 映射外部会话负载以及错误态重试回调", () => {
    interface RemoteSessionPayload {
      goal: string;
      payload: LiveSessionData;
    }
    let retryCount = 0;

    const { rerender } = render(
      <LiveSession
        data={{ goal: "外部会话适配任务", payload: SESSION_DATA }}
        adapter={(src: RemoteSessionPayload) => ({ ...src.payload, task: src.goal })}
      />,
    );

    expect(screen.getByRole("region", { name: "外部会话适配任务" })).toBeTruthy();

    rerender(
      <LiveSession
        data={undefined}
        status="error"
        error="协同会话连接超时"
        onRetry={() => {
          retryCount += 1;
        }}
      />,
    );

    expect(screen.getByText("协同会话连接超时")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retryCount).toBe(1);
  });
});

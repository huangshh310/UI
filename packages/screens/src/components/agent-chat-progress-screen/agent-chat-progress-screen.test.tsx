import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentChatProgressScreen, type AgentChatProgressData } from "../../index.js";

afterEach(cleanup);

const SAMPLE_DATA: AgentChatProgressData = {
  title: "季度营收归因分析",
  subtitle: "自动汇总财报与业务渠道数据",
  runStatus: "running",
  elapsedLabel: "00:42",
  messages: [
    {
      id: "m-1",
      role: "user",
      content: "对比 Q3 与 Q2 各区域留存率变化，并生成汇报摘要。",
      timestamp: "14:02",
    },
    {
      id: "m-2",
      role: "assistant",
      content: "已完成明细表解析，正在汇总华东与华南区留存差异并输出对比报告。",
      timestamp: "14:03",
      stepId: "st-2",
      stepLabel: "步骤 2 · 指标交叉对比",
    },
  ],
  steps: [
    {
      id: "st-1",
      title: "解析上传财报明细",
      status: "completed",
      durationMs: 1400,
      detail: "校验 12,480 行有效记录",
    },
    {
      id: "st-2",
      title: "指标交叉对比",
      status: "running",
      durationMs: 2800,
      detail: "计算分区域净留存率",
    },
    { id: "st-3", title: "生成汇报文档", status: "pending", detail: "输出结构化章节与结论" },
  ],
  artifacts: [
    {
      id: "art-1",
      title: "Q3_留存归因摘要.md",
      kind: "Markdown",
      summary: "核心结论与分区域留存率波动表",
      previewText: "## 华东区留存率 +3.4%\n主要来自年度续费激励生效。",
      meta: "4.2 KB · v2",
      href: "https://docs.nova.example/q3-retention",
      ready: true,
    },
    {
      id: "art-2",
      title: "风险外链产物",
      kind: "JSON",
      summary: "用于校验非法外链拦截",
      href: "javascript:void(0)",
      ready: false,
    },
  ],
  contextSources: [
    { id: "ctx-f1", category: "file", label: "Q3_营收明细.csv", meta: "1.8 MB" },
    { id: "ctx-a1", category: "app", label: "数据仓库连接器" },
    { id: "ctx-w1", category: "web", label: "行业留存基准 2026" },
    { id: "ctx-s1", category: "skill", label: "财务归因分析技能" },
  ],
  suggestedPrompts: ["补充大客户流失原因拆解"],
};

describe("AgentChatProgressScreen", () => {
  it("渲染并排对话与进度栏，支持步骤切换、产物预览回调、上下文芯片与消息发送", async () => {
    const user = userEvent.setup();
    const onSelectStep = vi.fn<(id: string) => void>();
    const onSelectArtifact = vi.fn<(id: string) => void>();
    const onSelectContextSource = vi.fn<(id: string) => void>();
    const onSendMessage = vi.fn<(content: string) => void>();
    const onStopRun = vi.fn<() => void>();

    render(
      <AgentChatProgressScreen
        data={SAMPLE_DATA}
        onSelectStep={onSelectStep}
        onSelectArtifact={onSelectArtifact}
        onSelectContextSource={onSelectContextSource}
        onSendMessage={onSendMessage}
        onStopRun={onStopRun}
      />,
    );

    expect(screen.getByText("已完成 1 / 3 步")).toBeTruthy();
    expect(screen.getByText("上传文件")).toBeTruthy();
    expect(screen.getByText("已连应用")).toBeTruthy();
    expect(screen.getByText("联网检索")).toBeTruthy();
    expect(screen.getByText("调用技能")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /步骤 2 · 指标交叉对比/ }));
    expect(onSelectStep).toHaveBeenCalledWith("st-2");

    const safeLink = screen.getByRole("link", { name: /打开完整产物/ });
    expect(safeLink.getAttribute("href")).toBe("https://docs.nova.example/q3-retention");

    await user.click(screen.getByRole("button", { name: /风险外链产物/ }));
    expect(onSelectArtifact).toHaveBeenCalledWith("art-2");
    expect(screen.getByText("链接协议受限，已阻止跳转")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /财务归因分析技能/ }));
    expect(onSelectContextSource).toHaveBeenCalledWith("ctx-s1");

    await user.click(screen.getByRole("button", { name: "停止执行" }));
    expect(onStopRun).toHaveBeenCalledTimes(1);

    const input = screen.getByRole("textbox", { name: "任务对话输入框" });
    await user.type(input, "请输出图表数据表");
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(onSendMessage).toHaveBeenCalledWith("请输出图表数据表");
  });

  it("支持 adapter、数据状态、自定义文案与 shell='inset' 包装", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentChatProgressScreen
        data={{ jobName: "月度巡检任务" }}
        adapter={(raw: { jobName: string }) => ({
          title: raw.jobName,
          steps: [{ id: "s-1", title: "采集日志", status: "completed", durationMs: 650 }],
        })}
        shell="inset"
        shellData={{ workspace: { name: "Atlas Ops" }, navItems: [{ id: "run", label: "巡检" }] }}
      />,
    );

    expect(screen.getByText("月度巡检任务")).toBeTruthy();
    expect(screen.getByText("Atlas Ops")).toBeTruthy();

    rerender(
      <AgentChatProgressScreen
        data={SAMPLE_DATA}
        status="error"
        error="任务通道中断"
        onRetry={onRetry}
        labels={{ retry: "恢复进度流" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "恢复进度流" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

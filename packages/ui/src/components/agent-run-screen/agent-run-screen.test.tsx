import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentRunScreen, type AgentRunData } from "../../index.js";

afterEach(cleanup);

const SAMPLE_DATA: AgentRunData = {
  runId: "run_9f2a4c",
  title: "发布变更说明与回滚预案生成",
  goal: "校验本次发版变更集并起草面向值班团队的发布通告。",
  runStatus: "awaiting_approval",
  metrics: { elapsedLabel: "01:18", tokenCount: 18420, toolCallCount: 3 },
  planSteps: [
    {
      id: "p-1",
      title: "采集提交变更与配置差异",
      status: "completed",
      summary: "扫描 14 个受影响服务模块",
      durationLabel: "8.2s",
    },
    {
      id: "p-2",
      title: "申请高风险配置写入审批",
      status: "waiting_approval",
      summary: "等待值班负责人确认灰度阈值",
    },
    { id: "p-3", title: "输出值班发布通告草稿", status: "pending" },
  ],
  toolCalls: [
    {
      id: "tc-1",
      name: "diff.collect_release",
      status: "success",
      summary: "汇总近 24 小时合并提交",
      durationLabel: "1.4s",
      input: { releaseTag: "v2.14.0", includeConfig: true },
      output: { changedFiles: 27, riskFlags: ["db-migration"] },
    },
    {
      id: "tc-2",
      name: "canary.simulate_rollout",
      status: "error",
      summary: "模拟 10% 灰度流量回放",
      durationLabel: "3.1s",
      input: { percent: 10 },
      errorMessage: "预发环境镜像校验超时",
    },
  ],
  approvals: [
    {
      id: "ap-1",
      title: "将灰度放量比例从 5% 调整为 20%",
      description: "该操作将修改生产路由权重，建议确认核心接口 P99 延迟稳定后再批准。",
      risk: "high",
      status: "pending",
      targetPreview: "route_weight: canary=20%, stable=80%",
      referenceHref: "https://docs.nova.example/rollout-policy",
    },
  ],
  draft: {
    id: "dr-1",
    title: "v2.14.0 发布通告草稿",
    formatLabel: "Markdown",
    versionLabel: "v2",
    highlights: ["含回滚步骤", "已核对监控指标"],
    content:
      "本次发布包含查询缓存重构与限流策略升级。\n\n如核心接口错误率超过 0.5%，请立即执行一键回滚预案。",
  },
};

describe("AgentRunScreen", () => {
  it("支持状态控制、展开工具入参出参、附带意见审批以及草稿编辑采纳复制", async () => {
    const user = userEvent.setup();
    const onPause = vi.fn<() => void>();
    const onApprove = vi.fn<(id: string, comment: string) => void>();
    const onAcceptDraft = vi.fn<(content: string) => void>();
    const onCopyDraft = vi.fn<(content: string) => void>();

    render(
      <AgentRunScreen
        data={SAMPLE_DATA}
        onPause={onPause}
        onApprove={onApprove}
        onAcceptDraft={onAcceptDraft}
        onCopyDraft={onCopyDraft}
      />,
    );

    expect(screen.getByText("v2.14.0 发布通告草稿")).toBeTruthy();
    expect(screen.getByText(/"releaseTag": "v2\.14\.0"/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "暂停" }));
    expect(onPause).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: /canary\.simulate_rollout/ }));
    expect(screen.getByText("预发环境镜像校验超时")).toBeTruthy();

    const refLink = screen.getByRole("link", { name: /查看影响范围文档/ });
    expect(refLink.getAttribute("href")).toBe("https://docs.nova.example/rollout-policy");

    const noteInput = screen.getByRole("textbox", { name: "审批意见" });
    await user.type(noteInput, "已确认延迟正常，允许放量");
    await user.click(screen.getByRole("button", { name: "批准执行" }));
    expect(onApprove).toHaveBeenCalledWith("ap-1", "已确认延迟正常，允许放量");
    expect(screen.getByText("已批准")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "编辑" }));
    const editor = screen.getByRole("textbox", { name: "草稿内容编辑器" });
    await user.type(editor, "\n\n补充：值班联系人林澈。");
    await user.click(screen.getByRole("button", { name: "复制草稿" }));
    expect(onCopyDraft).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "采纳草稿" }));
    expect(onAcceptDraft).toHaveBeenCalledWith(expect.stringContaining("补充：值班联系人林澈。"));
  });

  it("支持拒绝审批回调、adapter、数据状态、自定义文案与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onReject = vi.fn<(id: string, comment: string) => void>();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentRunScreen
        data={{ jobTitle: "安全基线核查运行" }}
        adapter={(raw: { jobTitle: string }) => ({
          title: raw.jobTitle,
          approvals: [
            {
              id: "ap-x",
              title: "修改防火墙白名单",
              description: "新增出口网段规则",
              risk: "medium",
              status: "pending",
              referenceHref: "javascript:alert(1)",
            },
          ],
        })}
        onReject={onReject}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Studio" },
          navItems: [{ id: "runs", label: "运行记录" }],
        }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("链接协议受限，已阻止跳转")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "拒绝" }));
    expect(onReject).toHaveBeenCalledWith("ap-x", "");

    rerender(
      <AgentRunScreen
        data={SAMPLE_DATA}
        status="error"
        error="运行日志拉取失败"
        onRetry={onRetry}
        labels={{ retry: "刷新运行状态" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "刷新运行状态" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiChatWorkflowScreen, type AiChatWorkflowData } from "../../index.js";

afterEach(cleanup);

const SAMPLE_WORKFLOW_DATA: AiChatWorkflowData = {
  title: "高优工单自动分派流",
  subtitle: "根据客户等级与问题标签自动分配值班处理人",
  environment: "sandbox",
  messages: [
    {
      id: "m-1",
      role: "user",
      author: "林澈",
      timestamp: "10:12",
      content: "帮我搭建一条高优工单分派流程，缺少区域字段时默认分派到亚太值班组。",
    },
    {
      id: "m-2",
      role: "assistant",
      author: "流程助手",
      timestamp: "10:13",
      content:
        "已完成 3 步流程草稿。样例 #3 因 region 字段为空触发空值校验失败，建议应用兜底映射修复。",
      fixId: "fix-region-fallback",
    },
  ],
  fixes: [
    {
      id: "fix-region-fallback",
      title: "补充 region 字段默认值",
      description: "当输入事件缺失 region 时回退为 apac，避免路由条件抛错。",
      targetNodeId: "node-transform",
      targetRowIds: ["row-3"],
      patchPreview: "region = event.region ?? 'apac'",
    },
  ],
  nodes: [
    {
      id: "node-trigger",
      kind: "trigger",
      title: "新建工单事件",
      connector: "工单网关",
      status: "passed",
      latencyMs: 18,
      summary: "监听 P1/P2 优先级工单创建事件",
      edgeLabel: "校验字段",
      configPairs: [{ key: "事件类型", value: "ticket.created" }],
    },
    {
      id: "node-transform",
      kind: "transform",
      title: "标准化客户区域",
      connector: "字段映射器",
      status: "failed",
      latencyMs: 34,
      summary: "提取客户所属区域并映射至值班队列",
      fixId: "fix-region-fallback",
      edgeLabel: "派发通知",
      configPairs: [{ key: "映射键", value: "payload.region" }],
    },
    {
      id: "node-action",
      kind: "action",
      title: "派发值班提醒",
      connector: "值班通道",
      status: "idle",
      summary: "向对应区域值班组推送工单卡片",
      configPairs: [{ key: "目标队列", value: "oncall-primary" }],
    },
  ],
  sampleRows: [
    {
      id: "row-1",
      label: "样例 #1 · 华东企业工单",
      inputSummary: "priority=P1, region=cn-east",
      outputSummary: "已派发至华东值班组",
      status: "passed",
    },
    {
      id: "row-2",
      label: "样例 #2 · 北美告警工单",
      inputSummary: "priority=P1, region=us-west",
      outputSummary: "已派发至北美值班组",
      status: "passed",
    },
    {
      id: "row-3",
      label: "样例 #3 · 缺省区域工单",
      inputSummary: "priority=P2, region=null",
      status: "failed",
      errorMessage: "缺少 region 字段，无法匹配目标值班队列",
      resolvedByFixId: "fix-region-fallback",
    },
  ],
  quickPrompts: ["补充超时升级节点"],
};

describe("AiChatWorkflowScreen", () => {
  it("渲染对话流与工作流画布，未全通过前禁用生产审批，应用修复并重测后解锁", async () => {
    const user = userEvent.setup();
    const onApplyFix = vi.fn<(fixId: string) => void>();
    const onRunSampleTest = vi.fn<() => void>();
    const onApproveProduction = vi.fn<() => void>();
    const onSelectNode = vi.fn<(nodeId: string) => void>();

    render(
      <AiChatWorkflowScreen
        data={SAMPLE_WORKFLOW_DATA}
        onApplyFix={onApplyFix}
        onRunSampleTest={onRunSampleTest}
        onApproveProduction={onApproveProduction}
        onSelectNode={onSelectNode}
      />,
    );

    const approveBtn = screen.getByRole("button", { name: "批准启用生产数据" });
    expect(approveBtn.hasAttribute("disabled")).toBe(true);

    await user.click(screen.getByRole("button", { name: /标准化客户区域/ }));
    expect(onSelectNode).toHaveBeenCalledWith("node-transform");

    await user.click(screen.getByRole("button", { name: "使用样例数据测试" }));
    expect(onRunSampleTest).toHaveBeenCalledTimes(1);
    expect(approveBtn.hasAttribute("disabled")).toBe(true);

    await user.click(screen.getByRole("button", { name: "应用建议修复" }));
    expect(onApplyFix).toHaveBeenCalledWith("fix-region-fallback");
    expect(approveBtn.hasAttribute("disabled")).toBe(true);

    await user.click(screen.getByRole("button", { name: "使用样例数据测试" }));
    expect(onRunSampleTest).toHaveBeenCalledTimes(2);
    expect(approveBtn.hasAttribute("disabled")).toBe(false);

    await user.click(approveBtn);
    expect(onApproveProduction).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "已启用生产数据" }).hasAttribute("disabled")).toBe(
      true,
    );
  });

  it("支持发送需求消息、快捷指令与 shell='inset' 包装", async () => {
    const user = userEvent.setup();
    const onSendMessage = vi.fn<(content: string) => void>();

    render(
      <AiChatWorkflowScreen
        data={SAMPLE_WORKFLOW_DATA}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Studio" },
          navItems: [{ id: "wf", label: "自动化" }],
        }}
        onSendMessage={onSendMessage}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );

    const input = screen.getByRole("textbox", { name: "描述自动化流程需求或调整规则" });
    await user.type(input, "增加重试次数到 3 次");
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(onSendMessage).toHaveBeenCalledWith("增加重试次数到 3 次");
    expect(screen.getByText("增加重试次数到 3 次")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "补充超时升级节点" }));
    expect(onSendMessage).toHaveBeenCalledWith("补充超时升级节点");
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AiChatWorkflowScreen
        data={{ name: "外部适配流程" }}
        adapter={(raw: { name: string }): AiChatWorkflowData => ({
          title: raw.name,
          messages: [{ id: "a", role: "assistant", content: "已同步" }],
          nodes: [{ id: "n1", kind: "trigger", title: "定时触发", status: "passed" }],
          sampleRows: [
            { id: "r1", label: "样例 A", inputSummary: "cron=0 9 * * *", status: "passed" },
          ],
        })}
        labels={{ approveProduction: "发布至正式环境" }}
      />,
    );

    expect(screen.getByText("外部适配流程")).toBeTruthy();
    expect(screen.getByRole("button", { name: "发布至正式环境" }).hasAttribute("disabled")).toBe(
      false,
    );

    rerender(
      <AiChatWorkflowScreen
        data={SAMPLE_WORKFLOW_DATA}
        status="error"
        error="工作流配置加载失败"
        onRetry={onRetry}
        labels={{ retry: "重新加载工作流" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载工作流" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

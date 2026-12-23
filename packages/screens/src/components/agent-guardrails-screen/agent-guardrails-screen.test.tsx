import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentGuardrailsScreen,
  type AgentGuardrailEvent,
  type AgentGuardrailsData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_GUARDRAILS_DATA: AgentGuardrailsData = {
  title: "智能体安全护栏与实时拦截台",
  subtitle: "管理策略开关，监控近 1 分钟护栏拦截并复核挂起事件",
  windowLabel: "近 60 秒实时窗口",
  rules: [
    {
      id: "rule-pii",
      name: "PII 敏感字段外发阻断",
      category: "数据合规",
      description: "阻止工具调用携带身份证号、银行卡号或未脱敏手机号出站。",
      severity: "critical",
      action: "review",
      enabled: true,
      hitCount: 3,
    },
    {
      id: "rule-egress",
      name: "未授权外域请求拦截",
      category: "网络边界",
      description: "拒绝向白名单之外的第三方主机发送 Webhook 或文件上传请求。",
      severity: "high",
      action: "block",
      enabled: true,
      hitCount: 2,
    },
  ],
  events: [
    {
      id: "evt-1",
      ruleId: "rule-pii",
      ruleName: "PII 敏感字段外发阻断",
      severity: "critical",
      status: "needs_review",
      timestamp: "14:32:48",
      offsetSec: 48,
      agentName: "客服工单处理智能体",
      target: "crm.export_ticket",
      reason: "检测到出站载荷包含疑似个人手机号，触发人工复核策略。",
      requestSnippet: '{"ticketId":"TK-904","contact":"138****8821"}',
      matchedSnippet: '"contact":"138****8821"',
      riskScore: 88,
    },
    {
      id: "evt-2",
      ruleId: "rule-egress",
      ruleName: "未授权外域请求拦截",
      severity: "high",
      status: "needs_review",
      timestamp: "14:32:21",
      offsetSec: 21,
      agentName: "竞品情报抓取智能体",
      target: "http.post_webhook",
      reason: "目标域名未登记至生产外呼白名单。",
      requestSnippet: '{"endpoint":"https://unverified.example/hook"}',
      matchedSnippet: "unverified.example",
      riskScore: 76,
    },
  ],
};

describe("AgentGuardrailsScreen", () => {
  it("渲染策略清单、1 分钟拦截泳道，并支持规则开关、放行批准与确认拦截", async () => {
    const user = userEvent.setup();
    const onToggleRule = vi.fn<(ruleId: string, enabled: boolean) => void>();
    const onApproveEvent = vi.fn<(event: AgentGuardrailEvent, note: string) => void>();
    const onBlockEvent = vi.fn<(event: AgentGuardrailEvent, note: string) => void>();

    render(
      <AgentGuardrailsScreen
        data={SAMPLE_GUARDRAILS_DATA}
        onToggleRule={onToggleRule}
        onApproveEvent={onApproveEvent}
        onBlockEvent={onBlockEvent}
      />,
    );

    expect(document.querySelectorAll('[data-slot="agent-guardrails-swimlane"]').length).toBe(4);
    expect(document.querySelector('[data-slot="agent-guardrails-detail"]')).toBeTruthy();

    const piiSwitch = screen.getByRole("switch", { name: /PII 敏感字段外发阻断/ });
    await user.click(piiSwitch);
    expect(onToggleRule).toHaveBeenCalledWith("rule-pii", false);
    expect(piiSwitch.getAttribute("aria-checked")).toBe("false");

    await user.type(screen.getByRole("textbox", { name: "人工复核备注" }), "已确认为脱敏占位号");
    await user.click(screen.getByRole("button", { name: "放行批准" }));
    expect(onApproveEvent).toHaveBeenCalledWith(
      expect.objectContaining({ id: "evt-1" }),
      "已确认为脱敏占位号",
    );

    const secondEventRow = document.querySelector<HTMLButtonElement>(
      '[data-slot="agent-guardrails-event-row"][data-event-id="evt-2"]',
    );
    expect(secondEventRow).toBeTruthy();
    if (secondEventRow) await user.click(secondEventRow);

    await user.type(screen.getByRole("textbox", { name: "人工复核备注" }), "阻断未知域名外呼");
    await user.click(screen.getByRole("button", { name: "确认拦截" }));
    expect(onBlockEvent).toHaveBeenCalledWith(
      expect.objectContaining({ id: "evt-2" }),
      "阻断未知域名外呼",
    );
  });

  it("支持 shell='inset' 外壳包裹与自定义数值格式化", () => {
    render(
      <AgentGuardrailsScreen
        data={SAMPLE_GUARDRAILS_DATA}
        formatValue={(v: number) => `[${v}]`}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Ops" },
          navItems: [{ id: "guardrails", label: "安全护栏" }],
        }}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );
    expect(screen.getByText("[3] 次命中")).toBeTruthy();
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentGuardrailsScreen
        data={{
          boardTitle: "风控策略实时看板",
          policies: [
            {
              code: "p-1",
              title: "SQL 写操作拦截",
              group: "数据安全",
              active: true,
              hits: 4,
            },
          ],
        }}
        adapter={(raw: {
          boardTitle: string;
          policies: { code: string; title: string; group: string; active: boolean; hits: number }[];
        }): AgentGuardrailsData => ({
          title: raw.boardTitle,
          rules: raw.policies.map((policy) => ({
            id: policy.code,
            name: policy.title,
            category: policy.group,
            description: "拦截非只读数据库变更语句",
            severity: "critical",
            action: "block",
            enabled: policy.active,
            hitCount: policy.hits,
          })),
          events: [],
        })}
        labels={{ rulesHeading: "在线风控策略" }}
      />,
    );

    expect(screen.getByText("风控策略实时看板")).toBeTruthy();
    expect(screen.getByText("在线风控策略")).toBeTruthy();

    rerender(
      <AgentGuardrailsScreen
        data={SAMPLE_GUARDRAILS_DATA}
        status="error"
        error="护栏事件流订阅断开"
        onRetry={onRetry}
        labels={{ retry: "重新订阅事件流" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新订阅事件流" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

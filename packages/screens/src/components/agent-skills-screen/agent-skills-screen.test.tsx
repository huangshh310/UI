import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentSkillsScreen,
  type AgentSkillItem,
  type AgentSkillsScreenData,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_SKILLS_DATA: AgentSkillsScreenData = {
  title: "智能体技能库",
  workspaceName: "ops-skills",
  skills: [
    {
      id: "sk-incident-triage",
      name: "故障告警初筛分诊",
      monogram: "诊",
      category: "可观测运维",
      version: "2.3.0",
      author: "平台可靠性团队",
      description: "自动聚合关联链路日志并识别首发异常节点，生成分诊结论。",
      installed: true,
      enabled: true,
      triggers: ["收到 P1 或 P2 级别生产告警事件时自动介入", "值班群内出现连续 3 条同类错误堆栈"],
      permissions: [
        { id: "p1", name: "读取监控指标与日志", scope: "观测平台只读", riskLevel: "low" },
        { id: "p2", name: "更新事件分派责任人", scope: "告警单写权限", riskLevel: "medium" },
      ],
      dependencies: ["观测平台连接器", "值班排班表"],
      recentRuns: [
        {
          id: "r1",
          summary: "分诊支付清分延迟告警 INC-9024",
          timeLabel: "18 分钟前",
          durationLabel: "4.2s",
          status: "succeeded",
        },
      ],
    },
    {
      id: "sk-sla-guard",
      name: "工单 SLA 预警助手",
      monogram: "单",
      category: "客户支持",
      version: "1.4.1",
      description: "在客户工单临近响应红线前自动提醒责任人并草拟进度回复。",
      installed: true,
      enabled: false,
      triggers: ["重点客户工单剩余响应时间低于 20 分钟"],
      permissions: [{ id: "p3", name: "读取工单详情", riskLevel: "low" }],
    },
    {
      id: "sk-release-notes",
      name: "变更说明自动编排",
      monogram: "发",
      category: "研发交付",
      version: "1.1.0",
      author: "发布工程组",
      description: "读取合并记录与关联缺陷自动生成结构化发布说明与回滚步骤。",
      installed: false,
      triggers: ["创建预发标签或提交发版审批单时自动触发"],
      permissions: [
        { id: "p4", name: "读取代码变更记录", scope: "代码仓库只读", riskLevel: "low" },
        { id: "p5", name: "创建发布说明草稿", scope: "文档空间写入", riskLevel: "medium" },
      ],
      dependencies: ["代码仓库连接器"],
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Ops", monogram: "N" },
  navItems: [{ id: "skills", label: "技能库" }],
};

describe("AgentSkillsScreen", () => {
  it("支持已安装与发现页签切换、搜索、启停、安装与右侧详情抽屉", async () => {
    const user = userEvent.setup();
    const onToggleSkill = vi.fn<(skill: AgentSkillItem, enabled: boolean) => void>();
    const onInstallSkill = vi.fn<(skill: AgentSkillItem) => void>();
    const onSelectSkill = vi.fn<(skill: AgentSkillItem | null) => void>();

    render(
      <AgentSkillsScreen
        data={SAMPLE_SKILLS_DATA}
        onToggleSkill={onToggleSkill}
        onInstallSkill={onInstallSkill}
        onSelectSkill={onSelectSkill}
      />,
    );

    await user.click(screen.getByRole("switch", { name: "切换技能启停状态：故障告警初筛分诊" }));
    expect(onToggleSkill).toHaveBeenCalledWith(
      expect.objectContaining({ id: "sk-incident-triage" }),
      false,
    );

    await user.click(screen.getByRole("button", { name: "查看技能详情：故障告警初筛分诊" }));
    expect(onSelectSkill).toHaveBeenCalledWith(
      expect.objectContaining({ id: "sk-incident-triage" }),
    );
    expect(screen.getByText("自动触发条件（When it steps in）")).toBeTruthy();
    expect(screen.getByText("分诊支付清分延迟告警 INC-9024")).toBeTruthy();
    expect(screen.getByText("观测平台连接器")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "关闭技能详情抽屉" }));
    expect(onSelectSkill).toHaveBeenLastCalledWith(null);

    await user.click(screen.getByRole("tab", { name: /发现与安装/ }));
    expect(screen.getByText("变更说明自动编排")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "安装技能：变更说明自动编排" }));
    expect(onInstallSkill).toHaveBeenCalledWith(
      expect.objectContaining({ id: "sk-release-notes" }),
    );

    await user.click(screen.getByRole("tab", { name: /已安装技能/ }));
    await user.type(screen.getByLabelText("搜索智能体技能"), "变更说明");
    expect(screen.getByText("变更说明自动编排")).toBeTruthy();
    expect(screen.queryByText("故障告警初筛分诊")).toBeNull();
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentSkillsScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "自定义技能中心",
          catalog: [
            {
              key: "s1",
              title: "慢查询诊断技能",
              group: "数据库运维",
              summary: "分析执行计划并给出索引建议。",
              active: true,
              when: ["查询耗时超过 2 秒时自动介入"],
              perms: ["数据库只读权限"],
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          catalog: {
            key: string;
            title: string;
            group: string;
            summary: string;
            active: boolean;
            when: string[];
            perms: string[];
          }[];
        }) => ({
          title: raw.heading,
          skills: raw.catalog.map((item) => ({
            id: item.key,
            name: item.title,
            category: item.group,
            description: item.summary,
            installed: true,
            enabled: item.active,
            triggers: item.when,
            permissions: item.perms.map((name, idx) => ({ id: `${item.key}-p${idx}`, name })),
          })),
        })}
        labels={{ tabInstalled: "工作区技能" }}
      />,
    );

    expect(screen.getByText("Nova Ops")).toBeTruthy();
    expect(screen.getByText("自定义技能中心")).toBeTruthy();
    expect(screen.getByRole("tab", { name: /工作区技能/ })).toBeTruthy();

    rerender(<AgentSkillsScreen status="loading" labels={{ loading: "正在读取技能目录" }} />);
    expect(screen.getByText("正在读取技能目录")).toBeTruthy();

    rerender(<AgentSkillsScreen status="empty" labels={{ empty: "暂无可用智能体技能" }} />);
    expect(screen.getByText("暂无可用智能体技能")).toBeTruthy();

    rerender(
      <AgentSkillsScreen
        status="error"
        error="技能注册中心暂时不可用"
        onRetry={onRetry}
        labels={{ retry: "重试同步技能库" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试同步技能库" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

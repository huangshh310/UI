import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentPermissionsScreen,
  type AgentActionPolicy,
  type AgentAppActionPermission,
  type AgentAutonomyLevel,
  type AgentConnectedApp,
  type AgentPermissionRedLine,
  type AgentPermissionsScreenData,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_PERMISSIONS_DATA: AgentPermissionsScreenData = {
  title: "智能体自主权限配置",
  workspaceName: "nova-ops",
  autonomyLevel: "balanced",
  redLines: [
    {
      id: "rl-prod-delete",
      title: "删除生产库记录或清空队列",
      description: "涉及不可逆数据删除前必须强制人工审批。",
      enabled: true,
      category: "数据安全",
    },
    {
      id: "rl-external-send",
      title: "向外部客户群发通知",
      description: "外发公告与邮件前需展示完整正文并等待确认。",
      enabled: false,
      category: "对外通信",
    },
  ],
  apps: [
    {
      id: "repohub",
      name: "RepoHub 代码仓",
      category: "代码与研发",
      accountLabel: "bot@nova.example",
      status: "connected",
      lastUsedAt: "5 分钟前",
      actions: [
        {
          id: "read-pr",
          name: "读取变更请求与构建日志",
          description: "拉取差异文件、检查单测与静态扫描结果。",
          riskLevel: "low",
          policy: "auto",
        },
        {
          id: "merge-main",
          name: "合并主干分支",
          description: "将已评审变更合入受保护主干分支。",
          riskLevel: "high",
          policy: "ask",
        },
      ],
    },
    {
      id: "deploydesk",
      name: "DeployDesk 发布台",
      category: "运维部署",
      status: "restricted",
      lastUsedAt: "28 分钟前",
      actions: [
        {
          id: "rollback-canary",
          name: "回滚灰度版本",
          description: "将灰度流量切回上一个健康基线版本。",
          riskLevel: "medium",
          policy: "ask",
        },
      ],
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Ops", monogram: "N" },
  navItems: [{ id: "permissions", label: "自主权限" }],
};

describe("AgentPermissionsScreen", () => {
  it("支持切换三档自主级别、切换安全红线开关与调整应用细粒度动作策略", async () => {
    const user = userEvent.setup();
    const onChangeAutonomy = vi.fn<(level: AgentAutonomyLevel) => void>();
    const onToggleRedLine = vi.fn<(rule: AgentPermissionRedLine, enabled: boolean) => void>();
    const onChangeAppAction =
      vi.fn<
        (
          app: AgentConnectedApp,
          action: AgentAppActionPermission,
          policy: AgentActionPolicy,
        ) => void
      >();

    render(
      <AgentPermissionsScreen
        data={SAMPLE_PERMISSIONS_DATA}
        onChangeAutonomy={onChangeAutonomy}
        onToggleRedLine={onToggleRedLine}
        onChangeAppAction={onChangeAppAction}
      />,
    );

    await user.click(screen.getByRole("radio", { name: /谨慎确认/ }));
    expect(onChangeAutonomy).toHaveBeenCalledWith("careful");

    await user.click(screen.getByRole("radio", { name: /高度自主/ }));
    expect(onChangeAutonomy).toHaveBeenCalledWith("hands_off");

    await user.click(
      screen.getByRole("switch", { name: "切换安全红线规则「向外部客户群发通知」" }),
    );
    expect(onToggleRedLine).toHaveBeenCalledWith(
      expect.objectContaining({ id: "rl-external-send" }),
      true,
    );

    await user.click(screen.getByRole("button", { name: "RepoHub 代码仓 合并主干分支 禁止" }));
    expect(onChangeAppAction).toHaveBeenCalledWith(
      expect.objectContaining({ id: "repohub" }),
      expect.objectContaining({ id: "merge-main" }),
      "deny",
    );
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentPermissionsScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "自定义权限策略页",
          mode: "careful" as AgentAutonomyLevel,
          guards: [{ key: "g1", name: "修改计费限额", detail: "涉及费用变更需审批", on: true }],
          connectors: [
            {
              key: "c1",
              title: "WikiDocs 文档库",
              group: "知识协作",
              caps: [
                { key: "a1", label: "写入文档草稿", info: "创建草稿页", mode: "auto" as const },
              ],
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          mode: AgentAutonomyLevel;
          guards: { key: string; name: string; detail: string; on: boolean }[];
          connectors: {
            key: string;
            title: string;
            group: string;
            caps: { key: string; label: string; info: string; mode: AgentActionPolicy }[];
          }[];
        }) => ({
          title: raw.heading,
          autonomyLevel: raw.mode,
          redLines: raw.guards.map((item) => ({
            id: item.key,
            title: item.name,
            description: item.detail,
            enabled: item.on,
          })),
          apps: raw.connectors.map((app) => ({
            id: app.key,
            name: app.title,
            category: app.group,
            status: "connected",
            actions: app.caps.map((cap) => ({
              id: cap.key,
              name: cap.label,
              description: cap.info,
              policy: cap.mode,
            })),
          })),
        })}
        labels={{ matrixHeading: "连接器动作权限表" }}
      />,
    );

    expect(screen.getByText("Nova Ops")).toBeTruthy();
    expect(screen.getByText("自定义权限策略页")).toBeTruthy();
    expect(screen.getByText("连接器动作权限表")).toBeTruthy();

    rerender(<AgentPermissionsScreen status="loading" labels={{ loading: "正在读取权限策略" }} />);
    expect(screen.getByText("正在读取权限策略")).toBeTruthy();

    rerender(<AgentPermissionsScreen status="empty" labels={{ empty: "暂无权限策略配置" }} />);
    expect(screen.getByText("暂无权限策略配置")).toBeTruthy();

    rerender(
      <AgentPermissionsScreen
        status="error"
        error="策略中心接口超时"
        onRetry={onRetry}
        labels={{ retry: "重试加载权限" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试加载权限" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SettingsGeneralScreen,
  type AppShellData,
  type SettingsGeneralContextPayload,
  type SettingsGeneralScreenData,
  type SettingsGeneralWorkspacePayload,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_GENERAL_DATA: SettingsGeneralScreenData = {
  title: "工作区通用设置",
  subtitle: "管理工作区基础标识、专属访问路径、企业背景上下文与生命周期安全操作。",
  activeSettingsSection: "general",
  settingsSections: [
    { id: "general", label: "工作区通用", group: "工作区" },
    { id: "billing", label: "账单与订阅", group: "工作区" },
    { id: "profile", label: "个人资料", group: "个人" },
  ],
  workspace: {
    monogram: "NS",
    name: "Nova Studio",
    slug: "nova-studio",
    urlPrefix: "https://app.nova.example/",
  },
  assistantContext: {
    summary: "我们是一家专注于跨框架 UI 组件平台的研发团队，输出需保持简洁客观。",
    maxLength: 1000,
    updatedAt: "2026-12-18",
  },
  dangerZone: {
    consequences: ["永久清空全部历史对话与共享知识库", "立即撤销所有成员与 API 集成访问权限"],
  },
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "settings", label: "系统设置" }],
};

describe("SettingsGeneralScreen", () => {
  it("支持导航切换、保存工作区表单、保存企业上下文以及完整工作区名称校验后删除工作区", async () => {
    const user = userEvent.setup();
    const onSelectSettingsSection = vi.fn<(sectionId: string) => void>();
    const onSaveWorkspace = vi.fn<(payload: SettingsGeneralWorkspacePayload) => void>();
    const onSaveContext = vi.fn<(payload: SettingsGeneralContextPayload) => void>();
    const onDeleteWorkspace = vi.fn<(workspaceName: string) => void>();

    render(
      <SettingsGeneralScreen
        data={SAMPLE_GENERAL_DATA}
        onSelectSettingsSection={onSelectSettingsSection}
        onSaveWorkspace={onSaveWorkspace}
        onSaveContext={onSaveContext}
        onDeleteWorkspace={onDeleteWorkspace}
      />,
    );

    await user.click(screen.getByRole("button", { name: "账单与订阅" }));
    expect(onSelectSettingsSection).toHaveBeenCalledWith("billing");

    const monogramInput = screen.getByLabelText("图标字标");
    await user.clear(monogramInput);
    await user.type(monogramInput, "at");
    const nameInput = screen.getByLabelText("工作区名称");
    await user.clear(nameInput);
    await user.type(nameInput, "Atlas Lab");
    const slugInput = screen.getByLabelText("工作区访问地址（Slug）");
    await user.clear(slugInput);
    await user.type(slugInput, "atlas-lab");
    await user.click(screen.getByRole("button", { name: "保存工作区信息" }));
    expect(onSaveWorkspace).toHaveBeenCalledWith({
      monogram: "AT",
      name: "Atlas Lab",
      slug: "atlas-lab",
    });

    const contextInput = screen.getByLabelText("面向 AI 助手的企业背景说明");
    await user.clear(contextInput);
    await user.type(contextInput, "专注企业级设计系统与研发效能工具。");
    await user.click(screen.getByRole("button", { name: "保存企业上下文" }));
    expect(onSaveContext).toHaveBeenCalledWith({
      summary: "专注企业级设计系统与研发效能工具。",
    });

    const deleteButton = screen.getByRole("button", { name: "删除工作区" });
    expect((deleteButton as HTMLButtonElement).disabled).toBe(true);

    const confirmInput = screen.getByLabelText("确认工作区名称");
    await user.type(confirmInput, "Atlas");
    expect((deleteButton as HTMLButtonElement).disabled).toBe(true);

    await user.clear(confirmInput);
    await user.type(confirmInput, "Atlas Lab");
    expect((deleteButton as HTMLButtonElement).disabled).toBe(false);
    await user.click(deleteButton);
    expect(onDeleteWorkspace).toHaveBeenCalledWith("Atlas Lab");
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <SettingsGeneralScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "适配工作区设置",
          org: { badge: "AO", title: "Atlas Ops", handle: "atlas-ops" },
          brief: "服务全球运维自动化团队。",
        }}
        adapter={(raw: {
          heading: string;
          org: { badge: string; title: string; handle: string };
          brief: string;
        }) => ({
          title: raw.heading,
          workspace: {
            monogram: raw.org.badge,
            name: raw.org.title,
            slug: raw.org.handle,
          },
          assistantContext: { summary: raw.brief },
        })}
        labels={{ saveWorkspaceAction: "应用工作区配置" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配工作区设置")).toBeTruthy();
    expect(screen.getByRole("button", { name: "应用工作区配置" })).toBeTruthy();

    rerender(<SettingsGeneralScreen status="loading" labels={{ loading: "正在加载工作区设置" }} />);
    expect(screen.getByText("正在加载工作区设置")).toBeTruthy();

    rerender(<SettingsGeneralScreen status="empty" labels={{ empty: "暂无工作区通用配置" }} />);
    expect(screen.getByText("暂无工作区通用配置")).toBeTruthy();

    rerender(
      <SettingsGeneralScreen
        status="error"
        error="工作区元数据读取失败"
        onRetry={onRetry}
        labels={{ retry: "重试获取工作区信息" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试获取工作区信息" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

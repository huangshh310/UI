import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SettingsPreferencesScreen,
  type AppShellData,
  type SettingsPreferencesScreenData,
  type SettingsPreferencesThemeMode,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_PREFERENCES_DATA: SettingsPreferencesScreenData = {
  title: "偏好设置",
  subtitle: "管理默认推理模型、界面外观、对话工具与长期系统指令。",
  activeSettingsSection: "preferences",
  settingsSections: [
    { id: "preferences", label: "偏好设置", group: "个人" },
    { id: "notifications", label: "通知设置", group: "个人" },
    { id: "privacy", label: "隐私与数据", group: "安全" },
  ],
  selectedModelId: "auto",
  models: [
    {
      id: "auto",
      name: "Auto",
      description: "按上下文复杂度与时延预算自动选择最优模型。",
      isAuto: true,
      badge: "智能路由",
    },
    {
      id: "nova-pro",
      name: "Nova Pro",
      description: "面向多步推理与长文档综合分析。",
      badge: "高精度",
      latencyHint: "1.4s 首字",
    },
  ],
  selectedLanguageId: "zh-CN",
  languages: [
    { id: "zh-CN", label: "简体中文", nativeLabel: "中国大陆" },
    { id: "en-US", label: "English", nativeLabel: "United States" },
  ],
  themeMode: "system",
  tools: [
    {
      id: "web-search",
      name: "联网检索",
      description: "自动抓取最新公开网页来源并附带引用。",
      enabled: true,
      iconKey: "search",
    },
    {
      id: "code-sandbox",
      name: "代码沙箱",
      description: "在隔离容器中运行数据分析与脚本校验。",
      enabled: false,
      iconKey: "code",
    },
  ],
  customInstructions: "回答先给结论，再补充步骤与边界条件。",
  instructionsMaxLength: 800,
  memories: [
    {
      id: "mem-1",
      content: "所有表格与接口示例优先使用简体中文与公制单位。",
      category: "输出偏好",
      updatedAt: "昨天",
      source: "设计规范对话",
      sourceHref: "https://docs.nova.example/style",
    },
    {
      id: "mem-2",
      content: "代码评审重点关注可访问性与依赖边界。",
      category: "工程约束",
      updatedAt: "3 天前",
      source: "危险链接测试",
      sourceHref: "javascript:alert(1)",
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "settings", label: "系统设置" }],
};

describe("SettingsPreferencesScreen", () => {
  it("支持左侧分组导航、模型与主题切换、工具瓷砖开关、系统指令保存与记忆管理", async () => {
    const user = userEvent.setup();
    const onSelectSettingsSection = vi.fn<(sectionId: string) => void>();
    const onSelectModel = vi.fn<(modelId: string) => void>();
    const onSelectLanguage = vi.fn<(languageId: string) => void>();
    const onChangeThemeMode = vi.fn<(mode: SettingsPreferencesThemeMode) => void>();
    const onToggleTool = vi.fn<(toolId: string, enabled: boolean) => void>();
    const onSaveInstructions = vi.fn<(instructions: string) => void>();
    const onDeleteMemory = vi.fn<(memoryId: string) => void>();
    const onClearMemories = vi.fn<() => void>();

    render(
      <SettingsPreferencesScreen
        data={SAMPLE_PREFERENCES_DATA}
        onSelectSettingsSection={onSelectSettingsSection}
        onSelectModel={onSelectModel}
        onSelectLanguage={onSelectLanguage}
        onChangeThemeMode={onChangeThemeMode}
        onToggleTool={onToggleTool}
        onSaveInstructions={onSaveInstructions}
        onDeleteMemory={onDeleteMemory}
        onClearMemories={onClearMemories}
      />,
    );

    await user.click(screen.getByRole("button", { name: "通知设置" }));
    expect(onSelectSettingsSection).toHaveBeenCalledWith("notifications");

    await user.click(screen.getByRole("button", { name: /Nova Pro/ }));
    expect(onSelectModel).toHaveBeenCalledWith("nova-pro");

    await user.selectOptions(screen.getByLabelText("界面语言"), "en-US");
    expect(onSelectLanguage).toHaveBeenCalledWith("en-US");

    await user.click(screen.getByRole("button", { name: "深色" }));
    expect(onChangeThemeMode).toHaveBeenCalledWith("dark");

    await user.click(screen.getByRole("switch", { name: /代码沙箱/ }));
    expect(onToggleTool).toHaveBeenCalledWith("code-sandbox", true);

    const textarea = screen.getByRole("textbox", { name: "自定义系统指令内容" });
    await user.clear(textarea);
    await user.type(textarea, "请优先给出可执行命令清单。");
    await user.click(screen.getByRole("button", { name: "保存指令" }));
    expect(onSaveInstructions).toHaveBeenCalledWith("请优先给出可执行命令清单。");

    expect(screen.getByRole("link", { name: /设计规范对话/ })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /危险链接测试/ })).toBeNull();

    await user.click(
      screen.getByRole("button", {
        name: "删除记忆：所有表格与接口示例优先使用简体中文与公制单位。",
      }),
    );
    expect(onDeleteMemory).toHaveBeenCalledWith("mem-1");

    await user.click(screen.getByRole("button", { name: "清空全部记忆" }));
    expect(onClearMemories).toHaveBeenCalledTimes(1);
    expect(screen.getByText("当前没有已保存的个人记忆")).toBeTruthy();
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <SettingsPreferencesScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "适配个人偏好",
          defaultEngine: "auto",
          engines: [{ key: "auto", label: "Auto 智能路由", auto: true }],
        }}
        adapter={(raw: {
          heading: string;
          defaultEngine: string;
          engines: { key: string; label: string; auto?: boolean }[];
        }) => ({
          title: raw.heading,
          selectedModelId: raw.defaultEngine,
          models: raw.engines.map((item) => ({
            id: item.key,
            name: item.label,
            isAuto: item.auto,
          })),
        })}
        labels={{ saveInstructionsAction: "提交系统指令" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配个人偏好")).toBeTruthy();
    expect(screen.getByRole("button", { name: "提交系统指令" })).toBeTruthy();

    rerender(
      <SettingsPreferencesScreen status="loading" labels={{ loading: "正在读取偏好配置" }} />,
    );
    expect(screen.getByText("正在读取偏好配置")).toBeTruthy();

    rerender(<SettingsPreferencesScreen status="empty" labels={{ empty: "暂无偏好配置项" }} />);
    expect(screen.getByText("暂无偏好配置项")).toBeTruthy();

    rerender(
      <SettingsPreferencesScreen
        status="error"
        error="偏好配置同步失败"
        onRetry={onRetry}
        labels={{ retry: "重试拉取偏好" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试拉取偏好" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

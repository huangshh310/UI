import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SettingsNotificationsScreen,
  type AppShellData,
  type SettingsNotificationChannel,
  type SettingsNotificationsDigestConfig,
  type SettingsNotificationsQuietHoursConfig,
  type SettingsNotificationsScreenData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_NOTIFICATIONS_DATA: SettingsNotificationsScreenData = {
  title: "通知设置",
  subtitle: "管理每日摘要投递节奏、各类事件渠道偏好与夜间免打扰静默时段。",
  activeSettingsSection: "notifications",
  settingsSections: [
    { id: "preferences", label: "偏好设置", group: "个人" },
    { id: "notifications", label: "通知设置", group: "个人" },
    { id: "privacy", label: "隐私与数据", group: "安全" },
  ],
  digest: {
    enabled: true,
    sendTime: "09:00",
    timezone: "Asia/Shanghai",
  },
  digestTimeOptions: ["08:00", "09:00", "18:00"],
  categories: [
    {
      id: "cat-mentions",
      title: "评论与 @提及",
      description: "有人在共享文件夹或文档评审中提及你时提醒。",
      channel: "both",
      helpHref: "https://docs.nova.example/notifications/mentions",
    },
    {
      id: "cat-agent",
      title: "后台任务完成",
      description: "长耗时分析或批量导出结束后的结果通知。",
      channel: "inbox",
      helpHref: "javascript:alert(1)",
    },
    {
      id: "cat-security",
      title: "异常登录与安全告警",
      description: "检测到新设备登录或令牌吊销时立即通知。",
      channel: "email",
      critical: true,
    },
  ],
  quietHours: {
    enabled: true,
    startTime: "22:00",
    endTime: "08:00",
    allowUrgent: true,
  },
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "settings", label: "系统设置" }],
};

describe("SettingsNotificationsScreen", () => {
  it("支持左侧导航切换、每日摘要保存、通知渠道四选一矩阵与静默时段设置", async () => {
    const user = userEvent.setup();
    const onSelectSettingsSection = vi.fn<(sectionId: string) => void>();
    const onSaveDigest = vi.fn<(config: SettingsNotificationsDigestConfig) => void>();
    const onChangeChannel =
      vi.fn<(categoryId: string, channel: SettingsNotificationChannel) => void>();
    const onChangeQuietHours = vi.fn<(config: SettingsNotificationsQuietHoursConfig) => void>();

    render(
      <SettingsNotificationsScreen
        data={SAMPLE_NOTIFICATIONS_DATA}
        onSelectSettingsSection={onSelectSettingsSection}
        onSaveDigest={onSaveDigest}
        onChangeChannel={onChangeChannel}
        onChangeQuietHours={onChangeQuietHours}
      />,
    );

    await user.click(screen.getByRole("button", { name: "隐私与数据" }));
    expect(onSelectSettingsSection).toHaveBeenCalledWith("privacy");

    await user.selectOptions(screen.getByLabelText("每日发送时间"), "18:00");
    await user.click(screen.getByRole("button", { name: "保存摘要设置" }));
    expect(onSaveDigest).toHaveBeenCalledWith({
      enabled: true,
      sendTime: "18:00",
      timezone: "Asia/Shanghai",
    });

    expect(screen.getAllByRole("link", { name: "规则说明" })).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "后台任务完成：移动端" }));
    expect(onChangeChannel).toHaveBeenCalledWith("cat-agent", "mobile");

    await user.selectOptions(screen.getByLabelText("开始时间"), "23:00");
    expect(onChangeQuietHours).toHaveBeenCalledWith({
      enabled: true,
      startTime: "23:00",
      endTime: "08:00",
      allowUrgent: true,
    });

    await user.click(screen.getByRole("switch", { name: "开启夜间免打扰" }));
    expect(onChangeQuietHours).toHaveBeenLastCalledWith({
      enabled: false,
      startTime: "23:00",
      endTime: "08:00",
      allowUrgent: true,
    });
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <SettingsNotificationsScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "适配通知偏好",
          dailyAt: "08:00",
          rules: [{ key: "r1", label: "部署状态提醒", mode: "both" as const }],
        }}
        adapter={(raw: {
          heading: string;
          dailyAt: string;
          rules: { key: string; label: string; mode: SettingsNotificationChannel }[];
        }) => ({
          title: raw.heading,
          digest: { enabled: true, sendTime: raw.dailyAt },
          categories: raw.rules.map((rule) => ({
            id: rule.key,
            title: rule.label,
            channel: rule.mode,
          })),
        })}
        labels={{ digestSaveAction: "确认保存摘要" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配通知偏好")).toBeTruthy();
    expect(screen.getByRole("button", { name: "确认保存摘要" })).toBeTruthy();

    rerender(
      <SettingsNotificationsScreen status="loading" labels={{ loading: "正在读取通知配置" }} />,
    );
    expect(screen.getByText("正在读取通知配置")).toBeTruthy();

    rerender(<SettingsNotificationsScreen status="empty" labels={{ empty: "暂无可配置的通知" }} />);
    expect(screen.getByText("暂无可配置的通知")).toBeTruthy();

    rerender(
      <SettingsNotificationsScreen
        status="error"
        error="通知策略服务暂时不可用"
        onRetry={onRetry}
        labels={{ retry: "重新加载通知配置" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载通知配置" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

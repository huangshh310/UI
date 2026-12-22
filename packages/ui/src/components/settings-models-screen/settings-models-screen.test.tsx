import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SettingsModelsScreen,
  type AppShellData,
  type SettingsModelsAddApiKeyPayload,
  type SettingsModelsAddEndpointPayload,
  type SettingsModelsDefaults,
  type SettingsModelsScreenData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_MODELS_DATA: SettingsModelsScreenData = {
  title: "模型配置",
  subtitle: "管理默认对话与图像模型、分地区供应商模型开关、私有推理端点与自有 API Key。",
  activeSettingsSection: "models",
  settingsSections: [
    { id: "teams", label: "成员与团队", group: "工作区" },
    { id: "models", label: "模型配置", group: "工作区", badge: "6" },
    { id: "security", label: "安全与访问", group: "安全" },
  ],
  defaults: {
    chatModelId: "nova-4",
    imageModelId: "lumen-draw-2",
  },
  regions: [
    {
      id: "cn-compliance",
      name: "国内合规节点",
      complianceTag: "数据本地留存",
      description: "推理流量与审计日志仅在境内合规集群内流转。",
    },
    {
      id: "na-east",
      name: "北美节点",
      complianceTag: "SOC2",
    },
    {
      id: "eu-central",
      name: "欧洲节点",
      complianceTag: "GDPR",
    },
  ],
  models: [
    {
      id: "nova-4",
      name: "Nova-4",
      provider: "Nova Cloud",
      regionId: "cn-compliance",
      capability: "chat",
      contextWindow: "256K",
      latencyHint: "1.1s 首字",
      enabled: true,
      badge: "主力",
    },
    {
      id: "nova-mini",
      name: "Nova-Mini",
      provider: "Nova Cloud",
      regionId: "cn-compliance",
      capability: "chat",
      contextWindow: "128K",
      latencyHint: "0.35s 首字",
      enabled: true,
    },
    {
      id: "atlas-vision",
      name: "Atlas-Vision",
      provider: "Atlas Labs",
      regionId: "na-east",
      capability: "vision",
      contextWindow: "128K",
      enabled: false,
    },
    {
      id: "lumen-draw-2",
      name: "Lumen-Draw 2",
      provider: "Lumen Studio",
      regionId: "eu-central",
      capability: "image",
      enabled: true,
    },
    {
      id: "lumen-draw-fast",
      name: "Lumen-Draw Fast",
      provider: "Lumen Studio",
      regionId: "eu-central",
      capability: "image",
      enabled: true,
    },
  ],
  endpoints: [
    {
      id: "ep-1",
      name: "华东私有推理网关",
      baseUrl: "https://gateway.nova.internal/v1",
      modelId: "nova-4-dedicated",
      regionLabel: "国内合规节点",
      statusLabel: "已连通",
    },
  ],
  apiKeys: [
    {
      id: "key-1",
      name: "生产推理主密钥",
      provider: "Nova Cloud",
      maskedKey: "nvsk••••91af",
      lastUsedAt: "10 分钟前",
      status: "active",
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "settings", label: "系统设置" }],
};

describe("SettingsModelsScreen", () => {
  it("支持默认模型切换、分地区开关、端点增删与自有 API Key 脱敏新增与吊销", async () => {
    const user = userEvent.setup();
    const onSelectSettingsSection = vi.fn<(sectionId: string) => void>();
    const onChangeDefaults = vi.fn<(defaults: SettingsModelsDefaults) => void>();
    const onToggleModel = vi.fn<(modelId: string, enabled: boolean) => void>();
    const onAddEndpoint = vi.fn<(payload: SettingsModelsAddEndpointPayload) => void>();
    const onRemoveEndpoint = vi.fn<(endpointId: string) => void>();
    const onAddApiKey = vi.fn<(payload: SettingsModelsAddApiKeyPayload) => void>();
    const onRevokeApiKey = vi.fn<(keyId: string) => void>();

    render(
      <SettingsModelsScreen
        data={SAMPLE_MODELS_DATA}
        onSelectSettingsSection={onSelectSettingsSection}
        onChangeDefaults={onChangeDefaults}
        onToggleModel={onToggleModel}
        onAddEndpoint={onAddEndpoint}
        onRemoveEndpoint={onRemoveEndpoint}
        onAddApiKey={onAddApiKey}
        onRevokeApiKey={onRevokeApiKey}
      />,
    );

    await user.click(screen.getByRole("button", { name: "成员与团队" }));
    expect(onSelectSettingsSection).toHaveBeenCalledWith("teams");

    await user.selectOptions(screen.getByLabelText("默认对话模型"), "nova-mini");
    expect(onChangeDefaults).toHaveBeenCalledWith({
      chatModelId: "nova-mini",
      imageModelId: "lumen-draw-2",
    });

    await user.selectOptions(screen.getByLabelText("默认图像模型"), "lumen-draw-fast");
    expect(onChangeDefaults).toHaveBeenCalledWith({
      chatModelId: "nova-mini",
      imageModelId: "lumen-draw-fast",
    });

    await user.click(screen.getByRole("switch", { name: "切换模型 Atlas-Vision 启用状态" }));
    expect(onToggleModel).toHaveBeenCalledWith("atlas-vision", true);

    await user.click(screen.getByRole("button", { name: "新增端点" }));
    await user.type(screen.getByLabelText("端点名称"), "欧洲合规网关");
    await user.type(screen.getByLabelText("目标模型标识"), "atlas-eu-1");
    await user.type(screen.getByLabelText("接口基础地址"), "javascript:alert(1)");
    await user.click(screen.getByRole("button", { name: "保存端点" }));
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(onAddEndpoint).not.toHaveBeenCalled();

    const urlInput = screen.getByLabelText("接口基础地址");
    await user.clear(urlInput);
    await user.type(urlInput, "https://eu.atlas.example/v1");
    await user.click(screen.getByRole("button", { name: "保存端点" }));
    expect(onAddEndpoint).toHaveBeenCalledWith({
      name: "欧洲合规网关",
      baseUrl: "https://eu.atlas.example/v1",
      modelId: "atlas-eu-1",
      regionLabel: undefined,
    });

    await user.click(screen.getByRole("button", { name: "删除自定义端点 华东私有推理网关" }));
    expect(onRemoveEndpoint).toHaveBeenCalledWith("ep-1");

    await user.click(screen.getByRole("button", { name: "新增密钥" }));
    await user.type(screen.getByLabelText("密钥备注名"), "研发测试密钥");
    await user.type(screen.getByLabelText("所属供应商"), "Atlas Labs");
    await user.type(screen.getByLabelText("密钥内容"), "atlk_live_9876543210abcd");
    await user.click(screen.getByRole("button", { name: "添加密钥" }));
    expect(onAddApiKey).toHaveBeenCalledWith({
      name: "研发测试密钥",
      provider: "Atlas Labs",
      secret: "atlk_live_9876543210abcd",
    });
    expect(screen.getByText("atlk••••abcd")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "吊销 API Key 生产推理主密钥" }));
    expect(onRevokeApiKey).toHaveBeenCalledWith("key-1");
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <SettingsModelsScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "适配模型中心",
          chatDefault: "nova-4",
          imageDefault: "lumen-draw",
          list: [
            {
              key: "nova-4",
              title: "Nova-4",
              vendor: "Nova Cloud",
              zone: "cn",
              kind: "chat" as const,
              active: true,
            },
            {
              key: "lumen-draw",
              title: "Lumen-Draw",
              vendor: "Lumen Studio",
              zone: "cn",
              kind: "image" as const,
              active: true,
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          chatDefault: string;
          imageDefault: string;
          list: {
            key: string;
            title: string;
            vendor: string;
            zone: string;
            kind: "chat" | "image";
            active: boolean;
          }[];
        }) => ({
          title: raw.heading,
          defaults: { chatModelId: raw.chatDefault, imageModelId: raw.imageDefault },
          regions: [{ id: "cn", name: "国内合规节点" }],
          models: raw.list.map((item) => ({
            id: item.key,
            name: item.title,
            provider: item.vendor,
            regionId: item.zone,
            capability: item.kind,
            enabled: item.active,
          })),
        })}
        labels={{ addEndpointAction: "接入自定义端点" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配模型中心")).toBeTruthy();
    expect(screen.getByRole("button", { name: "接入自定义端点" })).toBeTruthy();

    rerender(<SettingsModelsScreen status="loading" labels={{ loading: "正在读取模型清单" }} />);
    expect(screen.getByText("正在读取模型清单")).toBeTruthy();

    rerender(<SettingsModelsScreen status="empty" labels={{ empty: "暂无模型配置" }} />);
    expect(screen.getByText("暂无模型配置")).toBeTruthy();

    rerender(
      <SettingsModelsScreen
        status="error"
        error="模型目录同步失败"
        onRetry={onRetry}
        labels={{ retry: "重试同步模型" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试同步模型" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  OnboardingWebsiteScreen,
  type AppShellData,
  type OnboardingWebsiteScreenData,
  type OnboardingWebsiteSourceItem,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_WEBSITE_DATA: OnboardingWebsiteScreenData = {
  title: "添加网站与文档知识来源",
  subtitle: "输入官网、技术文档或帮助中心链接，助手将自动抓取并同步知识库。",
  suggestedUrls: [
    { url: "https://help.nova.example/faq", category: "help", label: "帮助中心 FAQ" },
  ],
  sources: [
    {
      id: "src-1",
      url: "https://nova.example",
      hostname: "nova.example",
      category: "website",
      status: "indexed",
      pageCount: 42,
    },
    {
      id: "src-2",
      url: "https://docs.nova.example",
      hostname: "docs.nova.example",
      category: "docs",
      status: "indexing",
      pageCount: 18,
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "website", label: "知识来源" }],
};

describe("OnboardingWebsiteScreen", () => {
  it("支持新增/移除知识来源并实时同步右侧表格、拦截非法协议并触发 onContinue", async () => {
    const user = userEvent.setup();
    const onAddSource = vi.fn<(source: OnboardingWebsiteSourceItem) => void>();
    const onRemoveSource = vi.fn<(source: OnboardingWebsiteSourceItem) => void>();
    const onContinue = vi.fn<(sources: OnboardingWebsiteSourceItem[]) => void>();

    render(
      <OnboardingWebsiteScreen
        data={SAMPLE_WEBSITE_DATA}
        onAddSource={onAddSource}
        onRemoveSource={onRemoveSource}
        onContinue={onContinue}
      />,
    );

    expect(screen.getByText("共 2 个来源")).toBeTruthy();
    expect(screen.getByText("已采集 60 页")).toBeTruthy();

    const urlInput = screen.getByLabelText("网站、技术文档或帮助中心地址");
    await user.type(urlInput, "javascript:alert(1)");
    await user.click(screen.getByRole("button", { name: "添加来源" }));
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(onAddSource).not.toHaveBeenCalled();

    await user.clear(urlInput);
    await user.click(screen.getByRole("button", { name: "帮助中心" }));
    await user.type(urlInput, "https://support.nova.example/guide");
    await user.click(screen.getByRole("button", { name: "添加来源" }));

    expect(onAddSource).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "https://support.nova.example/guide",
        category: "help",
        status: "queued",
      }),
    );
    expect(screen.getByText("共 3 个来源")).toBeTruthy();

    const table = screen.getByRole("table");
    expect(within(table).getByText("support.nova.example/guide")).toBeTruthy();
    expect(within(table).getByText("待抓取")).toBeTruthy();

    const removeButtons = screen.getAllByRole("button", {
      name: "移除来源 https://docs.nova.example",
    });
    await user.click(removeButtons[0]!);
    expect(onRemoveSource).toHaveBeenCalledWith(expect.objectContaining({ id: "src-2" }));
    expect(screen.getByText("共 2 个来源")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "继续配置品牌身份" }));
    expect(onContinue).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ url: "https://nova.example" }),
        expect.objectContaining({ url: "https://support.nova.example/guide" }),
      ]),
    );
  });

  it("支持 adapter、loading/empty/error 状态、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <OnboardingWebsiteScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "已适配域名接入",
          entries: [{ key: "e1", href: "https://kb.atlas.example", kind: "docs", pages: 24 }],
        }}
        adapter={(raw: {
          heading: string;
          entries: { key: string; href: string; kind: "docs"; pages: number }[];
        }) => ({
          title: raw.heading,
          sources: raw.entries.map((entry) => ({
            id: entry.key,
            url: entry.href,
            category: entry.kind,
            status: "indexed",
            pageCount: entry.pages,
          })),
        })}
        labels={{ continueAction: "进入品牌设置" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("已适配域名接入")).toBeTruthy();
    expect(screen.getByRole("button", { name: "进入品牌设置" })).toBeTruthy();

    rerender(<OnboardingWebsiteScreen status="loading" labels={{ loading: "正在扫描知识来源" }} />);
    expect(screen.getByText("正在扫描知识来源")).toBeTruthy();

    rerender(<OnboardingWebsiteScreen status="empty" labels={{ empty: "暂无可配置的网站来源" }} />);
    expect(screen.getByText("暂无可配置的网站来源")).toBeTruthy();

    rerender(
      <OnboardingWebsiteScreen
        status="error"
        error="知识来源校验服务异常"
        onRetry={onRetry}
        labels={{ retry: "重试连接" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试连接" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

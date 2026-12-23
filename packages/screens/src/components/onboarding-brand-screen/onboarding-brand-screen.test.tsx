import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  OnboardingBrandScreen,
  type AppShellData,
  type OnboardingBrandScreenData,
  type OnboardingBrandValue,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_BRAND_DATA: OnboardingBrandScreenData = {
  title: "确认企业名称与常用简称",
  subtitle: "帮助智能助手准确识别品牌称呼并生成一致的对话开场白。",
  sourceDomain: "nova.example",
  companyName: "星衡智研",
  aliases: ["星衡"],
  recommendedAliases: ["Nova", "Xingheng"],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "brand", label: "品牌身份" }],
};

describe("OnboardingBrandScreen", () => {
  it("支持填写品牌全称、采纳推荐简称、增删别名芯片并实时更新右侧预览与回调", async () => {
    const user = userEvent.setup();
    const onChangeBrand = vi.fn<(value: OnboardingBrandValue) => void>();
    const onContinue = vi.fn<(value: OnboardingBrandValue) => void>();
    const onBack = vi.fn<() => void>();

    render(
      <OnboardingBrandScreen
        data={SAMPLE_BRAND_DATA}
        onChangeBrand={onChangeBrand}
        onContinue={onContinue}
        onBack={onBack}
      />,
    );

    const previewPane = screen.getByRole("region", { name: /助手身份实时预览/ });
    expect(within(previewPane).getByText("星衡智研")).toBeTruthy();
    expect(within(previewPane).getByText("1 个别名")).toBeTruthy();

    const nameInput = screen.getByLabelText("企业或产品全称");
    await user.clear(nameInput);
    await user.type(nameInput, "星衡智研科技");
    expect(within(previewPane).getByText("星衡智研科技")).toBeTruthy();
    expect(onChangeBrand).toHaveBeenLastCalledWith(
      expect.objectContaining({ companyName: "星衡智研科技" }),
    );

    await user.click(screen.getByRole("button", { name: "采纳推荐简称 Nova" }));
    expect(within(previewPane).getByText("Nova")).toBeTruthy();
    expect(within(previewPane).getByText("2 个别名")).toBeTruthy();

    await user.type(screen.getByLabelText("新增品牌简称"), "XH");
    await user.click(screen.getByRole("button", { name: "添加" }));
    expect(within(previewPane).getByText("XH")).toBeTruthy();
    expect(within(previewPane).getByText("3 个别名")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "移除简称 星衡" }));
    expect(within(previewPane).getByText("2 个别名")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "返回上一步" }));
    expect(onBack).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "保存并完成配置" }));
    expect(onContinue).toHaveBeenCalledWith(
      expect.objectContaining({
        companyName: "星衡智研科技",
        aliases: ["Nova", "XH"],
      }),
    );
  });

  it("支持 adapter、loading/empty/error 状态、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <OnboardingBrandScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "已适配品牌身份向导",
          orgTitle: "云帆数据",
          nicknames: ["云帆"],
          hints: ["CloudSail"],
        }}
        adapter={(raw: {
          heading: string;
          orgTitle: string;
          nicknames: string[];
          hints: string[];
        }) => ({
          title: raw.heading,
          companyName: raw.orgTitle,
          aliases: raw.nicknames,
          recommendedAliases: raw.hints,
        })}
        labels={{ continueAction: "启用助手身份" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("已适配品牌身份向导")).toBeTruthy();
    expect(screen.getByRole("button", { name: "启用助手身份" })).toBeTruthy();

    rerender(
      <OnboardingBrandScreen status="loading" labels={{ loading: "正在提取网站品牌信息" }} />,
    );
    expect(screen.getByText("正在提取网站品牌信息")).toBeTruthy();

    rerender(<OnboardingBrandScreen status="empty" labels={{ empty: "暂无品牌配置草稿" }} />);
    expect(screen.getByText("暂无品牌配置草稿")).toBeTruthy();

    rerender(
      <OnboardingBrandScreen
        status="error"
        error="品牌信息识别超时"
        onRetry={onRetry}
        labels={{ retry: "重试识别" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试识别" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

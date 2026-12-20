/**
 * OnboardingWizardBlock 的行为规约。测试接缝：@matt-ui/motion 公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  OnboardingWizardBlock,
  type OnboardingRegion,
  type OnboardingResult,
  type OnboardingValue,
} from "../../index.js";

afterEach(cleanup);

const REGIONS: OnboardingRegion[] = [
  { id: "hz", label: "杭州一区", hint: "12ms" },
  { id: "bj", label: "北京二区", hint: "28ms" },
];

describe("OnboardingWizardBlock", () => {
  it("使用调用方提供的区域，完成后回调包含全部字段的表单", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn<(result: OnboardingResult) => void>();
    render(<OnboardingWizardBlock regions={REGIONS} onComplete={onComplete} />);

    await user.type(screen.getByLabelText("工作区名称"), "Acme Design");
    await user.click(screen.getByRole("button", { name: /北京二区/ }));
    await user.click(screen.getByRole("button", { name: "下一步" }));

    await user.click(screen.getByRole("switch", { name: "自动无障碍巡检门禁" }));
    await user.click(screen.getByRole("textbox", { name: "团队安全口令" }));
    await user.keyboard("2468");
    await user.click(screen.getByRole("button", { name: "下一步" }));

    expect(screen.getByText("确认并启动工作区")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "完成初始化" }));

    expect(onComplete).toHaveBeenCalledWith({
      workspace: "Acme Design",
      region: "bj",
      sso: true,
      audit: false,
      otp: "2468",
    });
    expect(screen.getByText("初始化已完成")).toBeTruthy();
  });

  it("工作区名称为空时阻止前进并提示错误；未提供 onComplete 时不渲染完成按钮", async () => {
    const user = userEvent.setup();
    render(<OnboardingWizardBlock />);

    expect(screen.queryByRole("group", { name: "默认部署区域" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(screen.getByRole("alert").textContent).toBe("请输入工作区名称");
    expect(screen.getByLabelText("工作区名称").getAttribute("aria-invalid")).toBe("true");

    await user.type(screen.getByLabelText("工作区名称"), "Lab");
    await user.click(screen.getByRole("button", { name: "下一步" }));
    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(screen.getByText("确认并启动工作区")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "完成初始化" })).toBeNull();
  });

  it("步骤与表单值均可受控，labels 覆盖内部文案", async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn<(step: number) => void>();
    const Controlled = () => {
      const [value, setValue] = useState<OnboardingValue>({
        workspace: "Ops",
        region: "hz",
        sso: false,
        audit: true,
        otp: "",
      });
      return (
        <OnboardingWizardBlock
          regions={REGIONS}
          value={value}
          onValueChange={setValue}
          step={1}
          onStepChange={onStepChange}
          labels={{ next: "Continue", sso: "Require SSO" }}
        />
      );
    };
    render(<Controlled />);

    const sso = screen.getByRole("switch", { name: "Require SSO" });
    expect(sso.getAttribute("aria-checked")).toBe("false");
    await user.click(sso);
    expect(screen.getByRole("switch", { name: "Require SSO" }).getAttribute("aria-checked")).toBe(
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onStepChange).toHaveBeenCalledWith(2);
    expect(screen.getByText("安全与发布策略")).toBeTruthy();
  });

  it("支持 embedded 变体、非受控初值并允许点击已完成步骤回跳", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <OnboardingWizardBlock variant="embedded" defaultValue={{ workspace: "Design Lab" }} />,
    );

    const root = container.querySelector('[data-slot="onboarding-wizard-block"]');
    expect(root?.getAttribute("data-variant")).toBe("embedded");

    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(screen.getByText("安全与发布策略")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /基础信息/ }));
    expect((screen.getByLabelText("工作区名称") as HTMLInputElement).value).toBe("Design Lab");
  });
});

import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import {
  IntegrationSettings,
  isValidDomain,
  maskApiKey,
  type IntegrationSettingsValues,
} from "../../index.js";

afterEach(cleanup);

const BASE_VALUES: Partial<IntegrationSettingsValues> = {
  enabled: true,
  apiKey: "",
  siteUrl: "mall.nova.example",
  timeZone: "(GMT +08:00) 上海",
};

describe("IntegrationSettings", () => {
  it("头部开关折叠主体并切换暂停副标题，同时不触发底部未保存更改条", async () => {
    const user = userEvent.setup();
    const toggleCalls: boolean[] = [];

    const { container } = render(
      <IntegrationSettings
        name="线上商城店铺"
        count={128}
        meta="连接于 2026年3月4日 09:12"
        defaultValues={BASE_VALUES}
        onToggle={(next) => toggleCalls.push(next)}
      />,
    );

    const card = screen.getByRole("region", { name: "线上商城店铺" });
    expect(within(card).getByText("128")).toBeTruthy();
    expect(within(card).getByText("连接于 2026年3月4日 09:12")).toBeTruthy();

    const toggle = within(card).getByRole("switch", { name: "启用同步" });
    expect(toggle.getAttribute("aria-checked")).toBe("true");
    expect(
      container.querySelector('[data-slot="is-save-bar-wrap"]')?.getAttribute("data-open"),
    ).toBeNull();

    await user.click(toggle);
    expect(toggleCalls).toEqual([false]);
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    expect(within(card).getByText("已暂停 · 当前不同步任何数据")).toBeTruthy();
    expect(container.querySelector('[data-slot="is-body-inner"]')?.hasAttribute("inert")).toBe(
      true,
    );
    expect(
      container.querySelector('[data-slot="is-save-bar-wrap"]')?.getAttribute("data-open"),
    ).toBeNull();

    await user.click(toggle);
    expect(toggleCalls).toEqual([false, true]);
    expect(within(card).getByText("连接于 2026年3月4日 09:12")).toBeTruthy();
    expect(container.querySelector('[data-slot="is-body-inner"]')?.hasAttribute("inert")).toBe(
      false,
    );
  });

  it("支持生成 API 密钥、显隐遮罩、复制提示与重新生成轮换", async () => {
    const user = userEvent.setup();
    let seq = 0;
    const generatedKeys = [
      "nova_key_1111222233334444555566667777aaaa",
      "nova_key_888899990000aaaabbbbccccddddeeee",
    ];

    const { container } = render(
      <IntegrationSettings
        name="线上商城店铺"
        defaultValues={BASE_VALUES}
        onGenerateKey={() => {
          const next = generatedKeys[seq] ?? generatedKeys[0]!;
          seq += 1;
          return next;
        }}
      />,
    );

    await user.click(screen.getByRole("button", { name: "生成新的 API 密钥" }));
    expect(container.querySelector('[data-slot="is-key-value"]')?.textContent).toBe(
      generatedKeys[0],
    );
    expect(screen.getByText("请立即复制——完整密钥仅展示一次。")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "隐藏密钥" }));
    expect(container.querySelector('[data-slot="is-key-value"]')?.textContent).toBe(
      maskApiKey(generatedKeys[0]!),
    );

    await user.click(screen.getByRole("button", { name: "显示密钥" }));
    expect(container.querySelector('[data-slot="is-key-value"]')?.textContent).toBe(
      generatedKeys[0],
    );

    await user.click(screen.getByRole("button", { name: "复制密钥" }));
    expect(screen.getByText("已复制到剪贴板。")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "重新生成" }));
    expect(container.querySelector('[data-slot="is-key-value"]')?.textContent).toBe(
      generatedKeys[1],
    );
  });

  it("站点域名合法与非法校验实时反馈，域名非法时禁用保存按钮", async () => {
    const user = userEvent.setup();
    expect(isValidDomain("mall.nova.example")).toBe(true);
    expect(isValidDomain("invalid domain")).toBe(false);
    expect(isValidDomain("a".repeat(254))).toBe(false);

    const { container } = render(
      <IntegrationSettings
        name="线上商城店铺"
        defaultValues={BASE_VALUES}
        siteHint="来自「设置 › 域名管理」的主站点域名"
      />,
    );

    expect(container.querySelector('[data-slot="is-domain-valid"]')).toBeTruthy();
    expect(screen.getByText("来自「设置 › 域名管理」的主站点域名")).toBeTruthy();

    const input = screen.getByLabelText("站点域名");
    await user.clear(input);
    await user.type(input, "not a valid host");

    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toContain("请输入有效的站点域名");
    const saveBtn = screen.getByRole("button", { name: "保存" });
    expect((saveBtn as HTMLButtonElement).disabled).toBe(true);

    await user.clear(input);
    await user.type(input, "shop.nova.example");
    expect(input.getAttribute("aria-invalid")).toBeNull();
    expect(container.querySelector('[data-slot="is-domain-valid"]')).toBeTruthy();
    expect((saveBtn as HTMLButtonElement).disabled).toBe(false);
  });

  it("时区选择器支持搜索过滤、选择更新与 Escape 关闭归还焦点", async () => {
    const user = userEvent.setup();

    render(<IntegrationSettings name="线上商城店铺" defaultValues={BASE_VALUES} />);

    const trigger = screen.getByRole("button", { name: /时区/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const searchInput = screen.getByPlaceholderText("搜索城市或时区偏移");
    await user.type(searchInput, "东京");
    expect(screen.queryByRole("button", { name: "(GMT +08:00) 上海" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "(GMT +09:00) 东京" }));
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.textContent).toContain("(GMT +09:00) 东京");

    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  });

  it("底部未保存更改条支持放弃还原草稿与保存提交更新基线", async () => {
    const user = userEvent.setup();
    const saved: IntegrationSettingsValues[] = [];
    let discards = 0;

    const { container } = render(
      <IntegrationSettings
        name="线上商城店铺"
        defaultValues={BASE_VALUES}
        onDiscard={() => {
          discards += 1;
        }}
        onSave={(next) => {
          saved.push(next);
        }}
      />,
    );

    const input = screen.getByLabelText("站点域名");
    await user.clear(input);
    await user.type(input, "draft.nova.example");
    expect(
      container.querySelector('[data-slot="is-save-bar-wrap"]')?.getAttribute("data-open"),
    ).toBe("true");

    await user.click(screen.getByRole("button", { name: "放弃" }));
    expect(discards).toBe(1);
    expect((input as HTMLInputElement).value).toBe("mall.nova.example");
    expect(
      container.querySelector('[data-slot="is-save-bar-wrap"]')?.getAttribute("data-open"),
    ).toBeNull();

    await user.clear(input);
    await user.type(input, "store.nova.example");
    await user.click(screen.getByRole("button", { name: "保存" }));
    expect(saved).toEqual([
      {
        enabled: true,
        apiKey: "",
        siteUrl: "store.nova.example",
        timeZone: "(GMT +08:00) 上海",
      },
    ]);
    expect(
      container.querySelector('[data-slot="is-save-bar-wrap"]')?.getAttribute("data-open"),
    ).toBeNull();
  });
});

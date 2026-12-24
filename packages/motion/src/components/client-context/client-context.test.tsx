import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ClientContext,
  type ClientContextData,
  type ClientContextFile,
  type ClientContextSettingKey,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_DATA: ClientContextData = {
  me: { name: "林澈", initials: "LC" },
  clients: [
    {
      id: "northwind",
      name: "北风国际物流",
      meta: "北风物流有限公司 · EUR · 财年截止 12 月 31 日",
      mark: "N",
      markTone: "signal",
      syncedLabel: "已同步 · 3 分钟前",
      kpis: [
        {
          id: "mrr",
          label: "月经常性收入",
          value: "€48.2k",
          previousLabel: "上月 €44.9k",
          deltaPercent: 7.4,
          series: [36, 39, 38, 42, 44, 46, 48.2],
          tone: "signal",
        },
        {
          id: "cash",
          label: "账面现金",
          value: "€612k",
          previousLabel: "上月 €648k",
          deltaPercent: -5.6,
          series: [690, 680, 665, 650, 642, 628, 612],
          tone: "amber",
        },
        {
          id: "margin",
          label: "毛利率",
          value: "64.1%",
          previousLabel: "上月 62.8%",
          deltaPercent: 1.3,
          series: [59, 60.2, 61, 60.5, 62.1, 63, 64.1],
          tone: "violet",
        },
        {
          id: "burn",
          label: "月净消耗",
          value: "€36.0k",
          previousLabel: "上月 €41.5k",
          deltaPercent: -13.3,
          series: [46, 44, 43, 41, 39, 38, 36],
          tone: "rose",
        },
      ],
      reports: [
        {
          id: "monthly-pl",
          title: "月度损益表",
          updatedAt: "1 天前",
          summary: "汉堡新航线带动营收增长 7%，运费成本持平，整体毛利率提升 1.3 个百分点。",
        },
        {
          id: "cash-runway",
          title: "现金跑道测算",
          updatedAt: "3 天前",
          summary: "按当前月净消耗估算，账面现金可覆盖约 17 个月运营周期。",
        },
      ],
      context: [
        {
          id: "ctx-1",
          kind: "note",
          author: "陈岚",
          authorInitials: "CL",
          timestamp: "今天",
          text: "财务负责人要求 @月度损益表 中的所有口径均按欧元核算，丹麦主体不再二次折算。",
        },
        {
          id: "ctx-2",
          kind: "report",
          author: "沈知行",
          authorInitials: "SZ",
          timestamp: "1 天前",
          reportTitle: "月度损益表",
        },
        {
          id: "ctx-3",
          kind: "files",
          author: "沈知行",
          authorInitials: "SZ",
          timestamp: "2 天前",
          files: [
            { id: "f-1", name: "budget-2027.pdf", kind: "pdf" },
            { id: "f-2", name: "fleet-costs-Q3.xlsx", kind: "xlsx" },
          ],
        },
        {
          id: "ctx-4",
          kind: "integration",
          timestamp: "1 周前",
          app: "Stripe",
          connected: true,
        },
      ],
      settings: {
        integrationApp: "Stripe",
        integrationDescription: "每小时自动同步营收与结算流水",
        integrationConnected: true,
        useInAiAnswers: true,
        dailyDigest: false,
        shareReports: false,
      },
    },
    {
      id: "lumen",
      name: "流明生物实验室",
      meta: "流明生物科技 · GBP · 财年截止 3 月 31 日",
      mark: "L",
      markTone: "amber",
      syncedLabel: "已同步 · 12 分钟前",
      kpis: [
        {
          id: "arr",
          label: "年度经常性收入",
          value: "£1.84m",
          previousLabel: "上月 £1.76m",
          deltaPercent: 4.5,
          series: [1.5, 1.6, 1.68, 1.72, 1.78, 1.84],
          tone: "amber",
        },
      ],
      reports: [
        {
          id: "q3-review",
          title: "Q3 董事会纪要",
          updatedAt: "2 天前",
          summary: "核心订阅续约率维持在 96%。",
        },
      ],
      context: [
        {
          id: "l-1",
          kind: "note",
          author: "周明远",
          authorInitials: "ZM",
          timestamp: "2 天前",
          text: "下周需准备 @Q3 董事会纪要 英文版财务附表。",
        },
      ],
    },
  ],
};

describe("ClientContext", () => {
  it("支持客户切换、新建客户、同步状态与 KPI 联动财务面板", async () => {
    const user = userEvent.setup();
    const onClientChange = vi.fn<(id: string) => void>();
    const onCreateClient = vi.fn<(name: string) => void>();
    const onSync = vi.fn<(id: string) => void>();

    render(
      <ClientContext
        data={SAMPLE_DATA}
        onClientChange={onClientChange}
        onCreateClient={onCreateClient}
        onSync={onSync}
      />,
    );

    expect(screen.getByRole("heading", { name: "北风国际物流" })).toBeTruthy();
    expect(screen.getByText("€48.2k")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /已同步/ }));
    expect(onSync).toHaveBeenCalledWith("northwind");

    await user.click(screen.getByRole("button", { name: /月经常性收入/ }));
    expect(screen.getByRole("tab", { name: "财务" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("+7.4%")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /切换客户/ }));
    await user.click(screen.getByRole("menuitemradio", { name: /流明生物实验室/ }));
    expect(onClientChange).toHaveBeenCalledWith("lumen");
    expect(screen.getByRole("heading", { name: "流明生物实验室" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /切换客户/ }));
    await user.type(screen.getByPlaceholderText("输入客户名称"), "云海能源科技");
    await user.click(screen.getByRole("button", { name: "添加" }));
    expect(onCreateClient).toHaveBeenCalledWith("云海能源科技");
    expect(screen.getByRole("heading", { name: "云海能源科技" })).toBeTruthy();
  });

  it("支持上下文 @提及、新增/删除条目、搜索空态、类型筛选、报告展开与设置开关", async () => {
    const user = userEvent.setup();
    const onAddContext =
      vi.fn<(id: string, text: string, files: readonly ClientContextFile[]) => void>();
    const onRemoveContext = vi.fn<(id: string, entryId: string) => void>();
    const onToggleSetting =
      vi.fn<(id: string, key: ClientContextSettingKey, val: boolean) => void>();

    render(
      <ClientContext
        data={SAMPLE_DATA}
        variant="classic"
        onAddContext={onAddContext}
        onRemoveContext={onRemoveContext}
        onToggleSetting={onToggleSetting}
      />,
    );

    const composer = screen.getByLabelText("添加客户上下文");
    await user.type(composer, "本周复盘 @");
    expect(screen.getByRole("menu", { name: "提及报告" })).toBeTruthy();
    await user.click(screen.getByRole("menuitem", { name: "月度损益表" }));
    await user.click(screen.getByRole("button", { name: "添加上下文" }));
    expect(onAddContext).toHaveBeenCalledWith(
      "northwind",
      expect.stringContaining("@月度损益表"),
      [],
    );

    await user.type(screen.getByLabelText("搜索上下文"), "完全不存在的关键字");
    expect(screen.getByText(/完全不存在的关键字/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "显示全部" }));
    expect(screen.getByText("budget-2027.pdf")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /筛选类型/ }));
    await user.click(screen.getByRole("menuitemradio", { name: /文件/ }));
    expect(screen.getByText("budget-2027.pdf")).toBeTruthy();
    expect(screen.queryByText(/Stripe/)).toBeNull();

    await user.click(screen.getByRole("button", { name: /筛选类型/ }));
    await user.click(screen.getByRole("menuitemradio", { name: /全部/ }));
    const removeButtons = screen.getAllByRole("button", { name: "移除条目" });
    await user.click(removeButtons[0]!);
    expect(onRemoveContext).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("tab", { name: "报告" }));
    await user.click(screen.getByRole("button", { name: /月度损益表/ }));
    expect(screen.getByText(/汉堡新航线带动营收增长/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "在上下文中提及" }));
    expect(screen.getByRole("tab", { name: "上下文" }).getAttribute("aria-selected")).toBe("true");

    await user.click(screen.getByRole("tab", { name: "设置" }));
    await user.click(screen.getByRole("switch", { name: /每日摘要推送/ }));
    expect(onToggleSetting).toHaveBeenCalledWith("northwind", "dailyDigest", true);
  });

  it("支持 adapter、loading/empty/error 数据状态与重试回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <ClientContext
        data={{ orgName: "星河精密制造", arrText: "¥1.2M" }}
        adapter={(raw: { orgName: string; arrText: string }): ClientContextData => ({
          clients: [
            {
              id: "xinghe",
              name: raw.orgName,
              meta: "CNY · 季度复盘",
              mark: "星",
              kpis: [{ id: "arr", label: "年收入", value: raw.arrText, series: [1, 1.1, 1.2] }],
              reports: [],
              context: [],
            },
          ],
        })}
      />,
    );

    expect(screen.getByRole("heading", { name: "星河精密制造" })).toBeTruthy();
    expect(screen.getByText("¥1.2M")).toBeTruthy();

    rerender(
      <ClientContext
        data={SAMPLE_DATA}
        status="error"
        error="客户上下文加载失败"
        onRetry={onRetry}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

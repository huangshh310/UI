import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CrmScreen,
  type CrmCompanyRecord,
  type CrmRecordEditPayload,
  type CrmScreenData,
  type CrmViewTab,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_CRM_DATA: CrmScreenData = {
  title: "企业客户与商机台",
  subtitle: "2026 Q3 销售管道与重点跟进台账",
  stages: [
    { id: "lead", label: "初步接洽", tone: "neutral" },
    { id: "proposal", label: "方案评审", tone: "primary" },
    { id: "negotiation", label: "商务谈判", tone: "warning" },
    { id: "won", label: "已签约", tone: "success" },
  ],
  views: [
    { id: "all", label: "全部客户", closable: false },
    { id: "high-intent", label: "高意向", filter: { minProbability: 70 } },
    { id: "this-week", label: "本周跟进", filter: { followUpThisWeek: true } },
  ],
  companies: [
    {
      id: "co-1",
      name: "星河精密制造",
      industry: "工业自动化",
      stageId: "negotiation",
      owner: "陈岚",
      amount: 480000,
      probability: 80,
      nextFollowUp: "2026-08-14",
      followUpThisWeek: true,
      contactName: "周明远",
      contactEmail: "zhou@xinghe.example",
      notes: "采购法务已完成终版条款审阅。",
    },
    {
      id: "co-2",
      name: "清风冷链物流",
      industry: "供应链物流",
      stageId: "proposal",
      owner: "林澈",
      amount: 260000,
      probability: 55,
      nextFollowUp: "2026-08-22",
      followUpThisWeek: false,
      contactName: "宋嘉宁",
    },
    {
      id: "co-3",
      name: "辰光数字医疗",
      industry: "智慧医疗",
      stageId: "won",
      owner: "陈岚",
      amount: 620000,
      probability: 100,
      nextFollowUp: "2026-08-12",
      followUpThisWeek: true,
      contactName: "顾行舟",
    },
  ],
};

describe("CrmScreen", () => {
  it("支持管道阶段筛选、视图页签切换/新增/关闭、行内编辑与行详情选中", async () => {
    const user = userEvent.setup();
    const onSelectCompany = vi.fn<(id: string) => void>();
    const onEditRecord = vi.fn<(payload: CrmRecordEditPayload) => void>();
    const onCreateView = vi.fn<(view: CrmViewTab) => void>();
    const onCloseView = vi.fn<(id: string) => void>();

    render(
      <CrmScreen
        data={SAMPLE_CRM_DATA}
        onSelectCompany={onSelectCompany}
        onEditRecord={onEditRecord}
        onCreateView={onCreateView}
        onCloseView={onCloseView}
      />,
    );

    expect(screen.getByText("星河精密制造")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "高意向" }));
    expect(screen.queryByText("清风冷链物流")).toBeNull();
    expect(screen.getByText("星河精密制造")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "关闭视图 高意向" }));
    expect(onCloseView).toHaveBeenCalledWith("high-intent");
    expect(screen.getByText("清风冷链物流")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "新建视图" }));
    expect(onCreateView).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: /^方案评审/ }));
    expect(screen.queryByText("星河精密制造")).toBeNull();
    expect(screen.getByText("清风冷链物流")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /^方案评审/ }));
    await user.click(screen.getByRole("button", { name: /^清风冷链物流/ }));
    expect(onSelectCompany).toHaveBeenCalledWith("co-2");

    await user.click(screen.getByRole("button", { name: /编辑 星河精密制造 的预计金额/ }));
    const amountInput = screen.getByRole("spinbutton", { name: "编辑 星河精密制造 的预计金额" });
    await user.clear(amountInput);
    await user.type(amountInput, "520000{Enter}");
    expect(onEditRecord).toHaveBeenCalledWith(
      expect.objectContaining({ companyId: "co-1", field: "amount", value: 520000 }),
    );
  });

  it("支持新建客户与 shell='inset' 包装", async () => {
    const user = userEvent.setup();
    const onCreateCompany = vi.fn<(record: CrmCompanyRecord) => void>();

    render(
      <CrmScreen
        data={SAMPLE_CRM_DATA}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Studio" },
          navItems: [{ id: "crm", label: "客户台账" }],
        }}
        onCreateCompany={onCreateCompany}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );

    await user.click(screen.getByRole("button", { name: "新建客户" }));
    await user.type(screen.getByLabelText("公司名称"), "岚云数据科技");
    await user.type(screen.getByLabelText("负责人"), "陆鸣");
    await user.click(screen.getByRole("button", { name: "确认创建" }));

    expect(onCreateCompany).toHaveBeenCalledWith(
      expect.objectContaining({ name: "岚云数据科技", owner: "陆鸣" }),
    );
    expect(screen.getAllByText("岚云数据科技").length).toBeGreaterThan(0);
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <CrmScreen
        data={{ title: "外部同步商机库", deals: [{ id: "d1", company: "远景储能", value: 90000 }] }}
        adapter={(raw: {
          title: string;
          deals: { id: string; company: string; value: number }[];
        }): CrmScreenData => ({
          title: raw.title,
          stages: [{ id: "open", label: "跟进中", tone: "primary" }],
          views: [{ id: "all", label: "全部商机", closable: false }],
          companies: raw.deals.map((deal) => ({
            id: deal.id,
            name: deal.company,
            stageId: "open",
            owner: "林澈",
            amount: deal.value,
          })),
        })}
        labels={{ createCompany: "录入新商机" }}
      />,
    );

    expect(screen.getByText("外部同步商机库")).toBeTruthy();
    expect(screen.getByRole("button", { name: "录入新商机" })).toBeTruthy();

    rerender(
      <CrmScreen
        data={SAMPLE_CRM_DATA}
        status="error"
        error="客户数据拉取失败"
        onRetry={onRetry}
        labels={{ retry: "重新加载客户" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载客户" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

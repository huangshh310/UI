import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AccountsDatabaseScreen,
  type AccountRecord,
  type AccountsDatabaseScreenData,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const ACCOUNTS_SAMPLE: AccountsDatabaseScreenData = {
  title: "目标企业追踪库",
  agentStatusLabel: "研究智能体持续监测中",
  accounts: [
    {
      id: "acc-1",
      name: "北极星云",
      domain: "polaris-cloud.example",
      websiteUrl: "https://polaris-cloud.example",
      industry: "云基础设施",
      stage: "C 轮",
      headquarters: "上海",
      summary: "面向中大型研发团队的分布式可观测性平台。",
      latestSignal: {
        id: "sig-1",
        label: "新增 18 个平台架构岗",
        detectedAt: "2 小时前",
        tone: "success",
      },
      teamSize: 420,
      teamGrowthPercent: 28,
      fitScore: 92,
      fitFactors: [{ id: "f1", label: "技术栈契合度", score: 95 }],
      keyContact: "陈屿 · 基础设施副总裁",
    },
    {
      id: "acc-2",
      name: "青禾生物",
      domain: "qinghe-bio.example",
      websiteUrl: "javascript:alert(1)",
      industry: "生命科学",
      latestSignal: {
        id: "sig-2",
        label: "发布实验数据湖招标",
        detectedAt: "昨天",
        tone: "warning",
      },
      teamSize: 165,
      teamGrowthPercent: -4,
      fitScore: 64,
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "accounts", label: "企业库" }],
};

describe("AccountsDatabaseScreen", () => {
  it("支持搜索、行业与匹配度筛选、排序、查看企业档案、收藏与不安全外链拦截", async () => {
    const user = userEvent.setup();
    const onSelectAccount = vi.fn<(account: AccountRecord | null) => void>();
    const onSaveAccount = vi.fn<(account: AccountRecord, nextSaved: boolean) => void>();

    render(
      <AccountsDatabaseScreen
        data={ACCOUNTS_SAMPLE}
        onSelectAccount={onSelectAccount}
        onSaveAccount={onSaveAccount}
      />,
    );

    expect(screen.getByRole("progressbar", { name: "北极星云 客户匹配度 92 分" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /北极星云/ }));
    expect(onSelectAccount).toHaveBeenCalledWith(ACCOUNTS_SAMPLE.accounts?.[0]);
    const websiteLink = screen.getByRole("link", { name: "访问官网" });
    expect(websiteLink.getAttribute("href")).toBe("https://polaris-cloud.example");

    const saveButtons = screen.getAllByRole("button", { name: "收藏" });
    await user.click(saveButtons[0]!);
    expect(onSaveAccount).toHaveBeenCalledWith(ACCOUNTS_SAMPLE.accounts?.[0], true);

    await user.click(screen.getByRole("button", { name: /青禾生物/ }));
    expect(screen.queryByRole("link", { name: "访问官网" })).toBeNull();
    expect(screen.getByText("外部链接协议受限")).toBeTruthy();

    await user.selectOptions(screen.getByLabelText("行业筛选"), "云基础设施");
    expect(screen.queryByRole("button", { name: /青禾生物/ })).toBeNull();

    await user.type(screen.getByRole("searchbox", { name: "搜索追踪企业" }), "不存在的企业");
    expect(screen.getByText("没有符合当前筛选条件的企业账户")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重置筛选" }));
    expect(screen.getByRole("button", { name: /青禾生物/ })).toBeTruthy();
  });

  it("支持 adapter、四态切换、labels 覆盖与 inset 外壳", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AccountsDatabaseScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          rows: [
            {
              id: "r1",
              org: "明澜制造",
              host: "minglan.example",
              sector: "工业软件",
              cue: "完成 B 轮融资",
              headcount: 230,
              growth: 19,
              match: 88,
            },
          ],
        }}
        adapter={(raw: {
          rows: {
            id: string;
            org: string;
            host: string;
            sector: string;
            cue: string;
            headcount: number;
            growth: number;
            match: number;
          }[];
        }) => ({
          title: "已适配企业库",
          accounts: raw.rows.map((row) => ({
            id: row.id,
            name: row.org,
            domain: row.host,
            industry: row.sector,
            latestSignal: { id: `${row.id}-sig`, label: row.cue },
            teamSize: row.headcount,
            teamGrowthPercent: row.growth,
            fitScore: row.match,
          })),
        })}
      />,
    );

    expect(screen.getByText("已适配企业库")).toBeTruthy();
    expect(screen.getByText("明澜制造")).toBeTruthy();
    expect(screen.getByText("Nova Studio")).toBeTruthy();

    rerender(<AccountsDatabaseScreen status="loading" labels={{ loading: "拉取企业档案中" }} />);
    expect(screen.getByText("拉取企业档案中")).toBeTruthy();

    rerender(<AccountsDatabaseScreen status="empty" labels={{ empty: "尚未追踪企业" }} />);
    expect(screen.getByText("尚未追踪企业")).toBeTruthy();

    rerender(
      <AccountsDatabaseScreen
        status="error"
        error="企业信号索引服务不可用"
        onRetry={onRetry}
        labels={{ retry: "重试拉取" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试拉取" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

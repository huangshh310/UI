import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ResearchSidebar, type ResearchSidebarData } from "../../index.js";

afterEach(cleanup);

const RESEARCH_DATA: ResearchSidebarData = {
  brand: { name: "深研工作台" },
  primary: { label: "新建研究简报", shortcut: "⌘N" },
  nav: [
    { id: "sources", label: "资料源", icon: "sources", meta: 126 },
    { id: "projects", label: "研究课题", icon: "projects", action: { label: "新建课题" } },
    { id: "alerts", label: "订阅追踪", icon: "alerts", badge: 2 },
    { id: "alerts", label: "重复项应忽略", icon: "alerts" },
  ],
  notebook: {
    title: "城市出行专题",
    items: [
      { id: "nb-notes", label: "访谈纪要", icon: "notes", meta: 12 },
      { id: "nb-board", label: "证据看板", icon: "board", meta: 27 },
      { id: "nb-ask", label: "向本课题提问", agent: true, shortcut: "⌘J" },
    ],
  },
  history: {
    label: "最近研究",
    items: [
      { id: "hist-1", label: "慢行车道与街区商业活力", meta: "8分钟" },
      { id: "hist-2", label: "拥堵费试点首年评估", meta: "2小时" },
    ],
  },
  sources: {
    count: 126,
    apps: [
      { id: "a1", label: "内部库", tone: "brand" },
      { id: "a2", label: "论文库", tone: "papers" },
      { id: "a3", label: "网页抓取", tone: "web" },
    ],
  },
  model: { name: "Scout 2" },
  user: { name: "林诺拉", detail: "政策研究室" },
};

describe("ResearchSidebar", () => {
  it("渲染品牌、去重主导航、一级课题树与最近研究，并默认激活首篇笔记", () => {
    render(<ResearchSidebar data={RESEARCH_DATA} defaultCurrent="nb-notes" defaultDeepResearch />);

    expect(screen.getByText("深研工作台")).toBeTruthy();
    expect(screen.queryByText("重复项应忽略")).toBeNull();
    expect(screen.getByRole("button", { name: /访谈纪要/ }).getAttribute("aria-current")).toBe(
      "page",
    );
    expect(screen.getByText("126 个资料源")).toBeTruthy();
    expect(screen.getByRole("switch", { name: "深度研究" }).getAttribute("aria-checked")).toBe(
      "true",
    );
  });

  it("支持课题树折叠展开、跨区选中联动与深度研究开关切换", () => {
    const picked: string[] = [];
    const deepStates: boolean[] = [];
    render(
      <ResearchSidebar
        data={RESEARCH_DATA}
        defaultCurrent="nb-notes"
        defaultDeepResearch
        onSelect={(id, meta) => picked.push(`${meta.kind}:${id}`)}
        onDeepResearchChange={(next) => deepStates.push(next)}
      />,
    );

    const folderBtn = screen.getByRole("button", { name: "城市出行专题" });
    fireEvent.click(folderBtn);
    expect(folderBtn.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("证据看板")).toBeNull();

    fireEvent.click(folderBtn);
    expect(screen.getByText("证据看板")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /慢行车道/ }));
    fireEvent.click(screen.getByRole("switch", { name: "深度研究" }));

    expect(picked).toEqual(["history:hist-1"]);
    expect(deepStates).toEqual([false]);
  });

  it("支持 56px 窄轨折叠并隐藏最近研究、资料源与深度研究开关", () => {
    const { container } = render(
      <ResearchSidebar data={RESEARCH_DATA} defaultCurrent="nb-notes" defaultDeepResearch />,
    );

    fireEvent.click(screen.getByRole("button", { name: "收起侧边栏" }));
    expect(container.querySelector("aside")?.getAttribute("data-collapsed")).toBe("true");
    expect(screen.queryByText("最近研究")).toBeNull();
    expect(screen.queryByText("126 个资料源")).toBeNull();
    expect(screen.queryByRole("switch", { name: "深度研究" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "展开侧边栏" }));
    expect(screen.getByText("最近研究")).toBeTruthy();
  });

  it("支持 adapter 外部数据转换与错误重试", () => {
    let retries = 0;
    const { rerender } = render(
      <ResearchSidebar
        data={{ labName: "能源研究组" }}
        adapter={(src) => ({
          brand: { name: src.labName },
          nav: [{ id: "sources", label: "资料源", icon: "sources", meta: 48 }],
        })}
      />,
    );
    expect(screen.getByText("能源研究组")).toBeTruthy();

    rerender(
      <ResearchSidebar
        data={{ labName: "能源研究组" }}
        adapter={(src) => ({ brand: { name: src.labName }, nav: [] })}
        status="error"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});

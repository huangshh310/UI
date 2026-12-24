import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AiAnswer, type AiAnswerData, type AiAnswerSource } from "../../index.js";

afterEach(cleanup);

const SOURCES: readonly AiAnswerSource[] = [
  {
    id: "s1",
    site: "团队文档",
    title: "秋季研讨会选址短名单与预算表",
    url: "https://docs.workspace.example/offsite/shortlist",
    snippet: "12 人三天两晚预算上限 ¥28,000，优先考虑步行可达且上午安静的片区。",
    kind: "doc",
  },
  {
    id: "s2",
    site: "协作频道",
    title: "#团队研讨会 —— 档期投票统计",
    url: "https://chat.workspace.example/channels/offsite",
    snippet: "10 月 16 至 18 日全员可出席，外地成员首日中午前可汇合。",
    kind: "chat",
  },
  {
    id: "s3",
    site: "城市百科",
    title: "满觉陇与虎跑片区 —— 西湖西线街区",
    url: "https://wiki.city.example/hangzhou/manjuelong",
    snippet: "地处西湖西南部山谷，桂花季清晨游人稀少，步行可达茶山步道。",
    kind: "wiki",
  },
  {
    id: "s4",
    site: "民宿名录",
    title: "青石庭院连栋独院（可住 14 人）",
    url: "https://stays.catalog.example/hz/qingshi",
    snippet: "两栋相邻独院共 12 间套房，三晚总价 ¥18,600，较酒店低 22%。",
    kind: "stay",
  },
  {
    id: "s5",
    site: "交通时刻",
    title: "京沪高铁抵杭东站上午班次汇总",
    url: "https://rail.transit.example/schedule/hz-east",
    snippet: "早班直达列车均于 10:40 前抵达杭州东站，打车至满觉陇约 35 分钟。",
    kind: "transit",
  },
  {
    id: "s6",
    site: "会务场地",
    title: "桂语山房共享白板与投影设备清单",
    url: "https://venues.events.example/hz/guiyu",
    snippet: "提供 86 寸交互屏与千兆专线，10 月中旬仅剩最后一个周末档期。",
    kind: "venue",
  },
];

const SAMPLE_DATA: AiAnswerData = {
  question: "团队秋季研讨会选在杭州哪片区域更合适？",
  sources: SOURCES,
  durationText: "3.4 秒内生成",
  answer: [
    "**满觉陇与虎跑片区**最契合 12 人研讨会：步行舒适且在预算内 [1,3]。",
    "",
    "- **时间安排**：10 月 16 至 18 日全员吻合 [2]。",
    "- **住宿方案**：两栋相邻独院比酒店省 22% [4,6]。",
    "",
    "建议本周内确认档期 [4]。",
  ].join("\n"),
  followUps: ["对比独院民宿与精品酒店的会议设施差异", "起草一份三天两晚的研讨会议程草案"],
};

interface ExternalQaPayload {
  prompt: string;
  replyMarkdown: string;
  latencySec: number;
  refs: readonly { key: string; publisher: string; headline: string; link: string }[];
}

describe("AiAnswer", () => {
  it("渲染问题标题、3 张来源卡与 +3 更多，并解析段落、列表、加粗与 [1,3] 引用芯片", () => {
    const { container } = render(<AiAnswer data={SAMPLE_DATA} />);

    expect(screen.getByRole("heading", { level: 3, name: SAMPLE_DATA.question })).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="ans-source-card"]')).toHaveLength(3);
    const moreBtn = container.querySelector('[data-slot="ans-sources-more"]');
    expect(moreBtn?.textContent).toContain("+3");
    expect(moreBtn?.textContent).toContain("更多");

    const body = container.querySelector('[data-slot="ans-body"]') as HTMLElement;
    expect(body.querySelectorAll("p").length).toBe(2);
    expect(body.querySelectorAll("ul li").length).toBe(2);
    expect(body.querySelector("strong")?.textContent).toBe("满觉陇与虎跑片区");
    expect(screen.getByRole("button", { name: /引用来源：团队文档，编号 1、3/ }).textContent).toBe(
      "团队文档 +1",
    );
  });

  it("支持悬停/聚焦引用芯片弹出预览浮层、与顶部来源卡和溢出块双向点亮，并按 Escape 关闭", () => {
    const { container } = render(<AiAnswer data={SAMPLE_DATA} />);
    const chip13 = screen.getByRole("button", { name: /引用来源：团队文档，编号 1、3/ });
    fireEvent.focus(chip13);

    const popover = container.querySelector('[data-slot="ans-cite-popover"]') as HTMLElement;
    expect(popover).toBeTruthy();
    expect(within(popover).getByText("docs.workspace.example")).toBeTruthy();
    expect(within(popover).getByText("wiki.city.example")).toBeTruthy();
    expect(within(popover).getByText(/预算上限 ¥28,000/)).toBeTruthy();

    const cards = container.querySelectorAll('[data-slot="ans-source-card"]');
    expect(cards[0]?.getAttribute("data-lit")).toBe("true");
    expect(cards[1]?.getAttribute("data-lit")).toBeNull();
    expect(cards[2]?.getAttribute("data-lit")).toBe("true");

    fireEvent.keyDown(chip13, { key: "Escape" });
    expect(container.querySelector('[data-slot="ans-cite-popover"]')).toBeNull();
    expect(cards[0]?.getAttribute("data-lit")).toBeNull();

    const chip46 = screen.getByRole("button", { name: /引用来源：民宿名录，编号 4、6/ });
    const moreBtn = container.querySelector('[data-slot="ans-sources-more"]') as HTMLElement;
    fireEvent.mouseEnter(chip46);
    expect(moreBtn.getAttribute("data-lit")).toBe("true");
    fireEvent.mouseLeave(chip46.parentElement as HTMLElement);
    expect(moreBtn.getAttribute("data-lit")).toBeNull();

    fireEvent.mouseEnter(cards[1]!);
    const chip2 = screen.getByRole("button", { name: /引用来源：协作频道，编号 2/ });
    expect(chip2.getAttribute("data-lit")).toBe("true");
    fireEvent.mouseLeave(cards[1]!);
    expect(chip2.getAttribute("data-lit")).toBeNull();

    fireEvent.mouseEnter(moreBtn);
    expect(chip46.getAttribute("data-lit")).toBe("true");
    fireEvent.mouseLeave(moreBtn);
    expect(chip46.getAttribute("data-lit")).toBeNull();
  });

  it("支持复制、重新生成、互斥反馈按钮与需改进原因抽屉以及相关追问回调", async () => {
    const events: string[] = [];
    const { container } = render(
      <AiAnswer
        data={SAMPLE_DATA}
        onCopy={(text) => events.push(`copy:${text.slice(0, 8)}`)}
        onRegenerate={() => events.push("regen")}
        onFeedback={(rating, reason) => events.push(`fb:${rating}:${reason ?? ""}`)}
        onFollowUp={(q) => events.push(`follow:${q}`)}
      />,
    );

    const status = container.querySelector('[data-slot="ans-status"]') as HTMLElement;
    expect(status.tagName).toBe("OUTPUT");
    expect(status.textContent).toBe("3.4 秒内生成");

    fireEvent.click(screen.getByRole("button", { name: "复制回答" }));
    expect(status.textContent).toBe("已复制");
    fireEvent.click(screen.getByRole("button", { name: "重新生成" }));

    const upBtn = screen.getByRole("button", { name: "回答有帮助" });
    const downBtn = screen.getByRole("button", { name: "回答需改进" });
    fireEvent.click(upBtn);
    expect(upBtn.getAttribute("aria-pressed")).toBe("true");
    expect(downBtn.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(downBtn);
    expect(upBtn.getAttribute("aria-pressed")).toBe("false");
    expect(downBtn.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "引用来源有误" }));
    await waitFor(() => {
      expect(container.querySelector('[data-slot="ans-feedback-drawer"]')).toBeNull();
    });

    fireEvent.click(screen.getByRole("button", { name: "起草一份三天两晚的研讨会议程草案" }));
    expect(events).toEqual([
      "copy:满觉陇与虎跑片区",
      "regen",
      "fb:up:",
      "fb:down:引用来源有误",
      "follow:起草一份三天两晚的研讨会议程草案",
    ]);
  });

  it("流式态展示停止按钮与阶段文案，点击停止中断生成并显示已停止状态", () => {
    let stopped = 0;
    const { container, rerender } = render(
      <AiAnswer
        data={{ ...SAMPLE_DATA, phase: "reading" }}
        streaming
        onStop={() => (stopped += 1)}
      />,
    );

    expect(screen.getByText("正在阅读 6 份来源")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "停止" }));
    expect(stopped).toBe(1);
    rerender(<AiAnswer data={SAMPLE_DATA} streaming={false} animate={false} />);
    expect(screen.queryByRole("button", { name: "停止" })).toBeNull();
    expect(screen.getByText("回答")).toBeTruthy();
    expect(container.querySelector('[data-slot="ans-status"]')?.textContent).toBe("已停止");
    expect(screen.getByRole("button", { name: "复制回答" })).toBeTruthy();
  });

  it("拦截危险 javascript:/vbscript:/data: 外链，仅允许 http:/https: 渲染为链接", () => {
    const { container } = render(
      <AiAnswer
        data={{
          question: "链接安全校验",
          answer: "查看参考 [1,2,3]。",
          sources: [
            {
              id: "ok",
              site: "团队文档",
              title: "安全文档",
              url: "https://docs.workspace.example/a",
            },
            { id: "js", site: "危险脚本", title: "恶意脚本链接", url: "javascript:alert(1)" },
            { id: "data", site: "危险数据", title: "数据协议链接", url: "data:text/html,<b>x</b>" },
          ],
        }}
      />,
    );

    const links = container.querySelectorAll("a[href]");
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute("href")).toBe("https://docs.workspace.example/a");

    fireEvent.focus(screen.getByRole("button", { name: /引用来源：团队文档/ }));
    const popover = container.querySelector('[data-slot="ans-cite-popover"]') as HTMLElement;
    expect(popover).toBeTruthy();
    expect(popover.querySelectorAll("a[href]")).toHaveLength(1);
    expect(within(popover).getByText("恶意脚本链接")).toBeTruthy();
    expect(within(popover).getByText("数据协议链接")).toBeTruthy();
  });

  it("支持 adapter 适配外部负载与加载、空态及错误态重试", () => {
    let retries = 0;
    const raw: ExternalQaPayload = {
      prompt: "新版缓存策略有哪些收益？",
      replyMarkdown: "命中率提升 **18%**，首屏延迟下降明显 [1]。",
      latencySec: 2.1,
      refs: [
        {
          key: "r1",
          publisher: "团队文档",
          headline: "边缘缓存压测报告",
          link: "https://docs.workspace.example/cache",
        },
      ],
    };

    const { rerender } = render(
      <AiAnswer
        data={raw}
        adapter={(src) => ({
          question: src.prompt,
          answer: src.replyMarkdown,
          durationText: `${src.latencySec} 秒内生成`,
          sources: src.refs.map((r) => ({
            id: r.key,
            site: r.publisher,
            title: r.headline,
            url: r.link,
          })),
        })}
      />,
    );

    expect(screen.getByText("新版缓存策略有哪些收益？")).toBeTruthy();
    expect(screen.getByText("2.1 秒内生成")).toBeTruthy();

    rerender(<AiAnswer status="loading" />);
    expect(screen.getByText("正在检索来源并生成回答")).toBeTruthy();

    rerender(<AiAnswer />);
    expect(screen.getByText("暂无回答内容")).toBeTruthy();

    rerender(<AiAnswer status="error" error="检索服务暂时不可用" onRetry={() => (retries += 1)} />);
    expect(screen.getByRole("alert").textContent).toContain("检索服务暂时不可用");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});

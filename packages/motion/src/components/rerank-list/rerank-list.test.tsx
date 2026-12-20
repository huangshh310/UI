import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RerankList, type RerankQuery } from "../../index.js";

afterEach(cleanup);

const query: RerankQuery = {
  id: "refund",
  query: "退款多久到账？",
  chunks: [
    {
      id: "arrival",
      title: "到账时间",
      source: { name: "帮助中心" },
      snippet: "原路退回需要三个工作日。",
      reason: "说明了处理时长。",
      similarity: 0.6,
      relevance: 0.9,
    },
    { id: "cancel", title: "取消申请", similarity: 0.95, relevance: 0.1 },
    { id: "bank", title: "银行入账", similarity: 0.95, relevance: 0.9 },
  ],
};
const other = { ...query, id: "other", query: "银行何时入账？", topK: 0 };
const rows = () => within(screen.getByRole("list")).getAllByRole("button");

function expectOrder(...titles: string[]) {
  const buttons = rows();
  titles.forEach((title, index) => expect(within(buttons[index]!).getByText(title)).toBeTruthy());
}

interface RawSearchHit {
  doc_id: string;
  heading: string;
  vec_score: number;
  rerank_score: number;
}

interface RawSearchBatch {
  q_id: string;
  question: string;
  hits: RawSearchHit[];
}

describe("RerankList", () => {
  it("召回与重排分别按原始输入打破平局，按召回名次计算升降", async () => {
    const user = userEvent.setup();
    const view = render(<RerankList data={[query]} topK={2} />);
    await user.click(screen.getByRole("button", { name: "暂停重排" }));
    expectOrder("取消申请", "银行入账", "到账时间");
    expect(rows()[0]?.textContent).toContain("相似度 0.95");
    view.rerender(<RerankList data={[query]} topK={2} autoPlay={false} />);
    expectOrder("到账时间", "银行入账", "取消申请");
    expect(
      screen.getByRole("button", { name: /第 1 名.*帮助中心.*相关性 0.90.*上升 2 名.*已入选/ }),
    ).toBe(rows()[0]);
    expect(screen.getByRole("button", { name: /下降 2 名.*未入选/ })).toBe(rows()[2]);
    expect(screen.getByRole("status").textContent).toBe("已加入提示词：到账时间、银行入账");
    expect(query.chunks.map((chunk) => chunk.id)).toEqual(["arrival", "cancel", "bank"]);
  });

  it("在当前排名中单次 Tab 进入，用方向键浏览并展开原文和评分依据", async () => {
    const user = userEvent.setup();
    render(<RerankList data={[query, other]} autoPlay={false} />);
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(rows()[0]);
    await user.keyboard("{End}{ArrowUp}");
    expect(document.activeElement).toBe(rows()[1]);
    await user.keyboard("{Home}{Enter}");
    const detail = screen.getByRole("article", { name: "到账时间详情" });
    expect(detail.textContent).toContain("原路退回需要三个工作日。");
    expect(detail.textContent).toContain("说明了处理时长。");
    expect(detail.textContent).toMatch(/相似度 0.60.*第 3 名.*相关性 0.90.*第 1 名/);
    await user.keyboard("{Escape}{ArrowDown}{Tab}");
    expect(screen.queryByRole("article")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "上一个问题" }));
  });

  it("暂停切题显示最终结果，问题可覆盖全局截取数，零条和全部入选不混淆", async () => {
    const user = userEvent.setup();
    render(<RerankList data={[query, other]} autoPlay={false} topK={9} />);
    expect(screen.queryByText("加入提示词")).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("到账时间、银行入账、取消申请");
    await user.click(rows()[0]!);
    await user.click(screen.getByRole("button", { name: "下一个问题" }));
    expect(screen.getByText(other.query)).toBeTruthy();
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("没有片段加入提示词");
    expect(screen.getAllByRole("button", { name: /未入选/ })).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "上一个问题" }));
    expect(screen.getByText(query.query)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "播放重排" }));
    expectOrder("取消申请", "银行入账", "到账时间");
  });

  it("由调用方调整 Top K，边界禁用相应操作，保留展开的片段", async () => {
    const user = userEvent.setup();
    const changes: [number, string][] = [];
    const props = {
      data: [query],
      autoPlay: false,
      onTopKChange: (k: number, q: RerankQuery) => changes.push([k, q.id]),
    };
    const view = render(<RerankList {...props} topK={0} />);
    await user.click(rows()[0]!);
    await user.click(screen.getByRole("button", { name: "减少入选数量" }));
    await user.click(screen.getByRole("button", { name: "增加入选数量" }));
    expect(screen.getByRole("status").textContent).toBe("没有片段加入提示词");
    view.rerender(<RerankList {...props} topK={1} />);
    expect(screen.getByRole("status").textContent).toBe("已加入提示词：到账时间");
    expect(screen.getByRole("article", { name: "到账时间详情" })).toBeTruthy();
    view.rerender(<RerankList {...props} topK={3} />);
    await user.click(screen.getByRole("button", { name: "增加入选数量" }));
    await user.click(screen.getByRole("button", { name: "减少入选数量" }));
    expect(changes).toEqual([
      [1, "refund"],
      [2, "refund"],
    ]);
  });

  it("支持加载态、空态、错误态及 onRetry，并保持模型标题栏可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const model = { id: "bge", name: "BGE Reranker", subtitle: "Cross-Encoder" };

    const { rerender } = render(<RerankList model={model} status="loading" />);
    expect(screen.getByText("BGE Reranker")).toBeTruthy();
    expect(document.querySelector('[data-slot="rerank-list"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(<RerankList model={model} data={[]} labels={{ empty: "暂无重排结果" }} />);
    expect(screen.getByText("BGE Reranker")).toBeTruthy();
    expect(screen.getByText("暂无重排结果")).toBeTruthy();

    rerender(<RerankList model={model} status="error" error="重排服务超时" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("重排服务超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持 adapter 转换、formatValue 格式化、labels 覆盖与受控 page/expandedId", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn<(page: number, q: RerankQuery) => void>();
    const onExpandedIdChange = vi.fn<(id: string | null) => void>();
    const batches: RawSearchBatch[] = [
      {
        q_id: "b1",
        question: "How to rotate keys?",
        hits: [
          { doc_id: "d1", heading: "Dual-key rotation", vec_score: 0.72, rerank_score: 0.96 },
          { doc_id: "d2", heading: "Create API key", vec_score: 0.91, rerank_score: 0.34 },
        ],
      },
      {
        q_id: "b2",
        question: "Second question",
        hits: [{ doc_id: "d3", heading: "Fallback doc", vec_score: 0.5, rerank_score: 0.8 }],
      },
    ];

    render(
      <RerankList
        data={batches}
        adapter={(list: RawSearchBatch[]) =>
          list.map((b) => ({
            id: b.q_id,
            query: b.question,
            chunks: b.hits.map((h) => ({
              id: h.doc_id,
              title: h.heading,
              similarity: h.vec_score,
              relevance: h.rerank_score,
            })),
          }))
        }
        autoPlay={false}
        page={0}
        onPageChange={onPageChange}
        expandedId="d1"
        onExpandedIdChange={onExpandedIdChange}
        formatValue={(v) => `${Math.round(v * 100)}%`}
        labels={{
          chunkCount: (c) => `${c} chunks`,
          relevance: "Relevance",
          nextQuery: "Next query",
        }}
      />,
    );

    expect(screen.getByText("2 chunks")).toBeTruthy();
    expect(screen.getByText("96%")).toBeTruthy();
    expect(screen.getByRole("article", { name: "Dual-key rotation详情" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Next query" }));
    expect(onPageChange).toHaveBeenCalledWith(1, expect.objectContaining({ id: "b2" }));
    expect(onExpandedIdChange).toHaveBeenCalledWith(null, undefined);
  });

  it("区分没有问题与没有匹配片段，数据更新后仍能浏览其他问题", async () => {
    const user = userEvent.setup();
    const view = render(<RerankList data={[]} />);
    expect(screen.getByText("暂无检索问题")).toBeTruthy();
    view.rerender(<RerankList data={[{ ...other, chunks: [] }, query]} autoPlay={false} />);
    expect(screen.getByText("未检索到匹配片段")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "下一个问题" }));
    expect(screen.getByText(query.query)).toBeTruthy();
    view.rerender(<RerankList data={[other]} autoPlay={false} />);
    expect(screen.getByText(other.query)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "下一个问题" })).toBeNull();
  });
});

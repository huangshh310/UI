/** DeepResearchProgress 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DeepResearchProgress,
  type DeepResearchProgressData,
  type ResearchSection,
  type ResearchSource,
} from "../../index.js";

afterEach(cleanup);

const sources: ResearchSource[] = [
  {
    id: "a",
    domain: "one.test",
    title: "定价规则白皮书",
    status: "read",
    sections: ["p"],
    quote: "按月提供基础额度，超出部分按用量计费",
    mark: "基础额度",
  },
  { id: "b", domain: "two.test", title: "计费对比研究", status: "reading", quote: "多档套餐组合" },
];

const sections: ResearchSection[] = [
  { id: "p", title: "主流计费模型", status: "writing", words: 1250, cites: ["a"] },
];

const data: DeepResearchProgressData = {
  question: "SaaS 产品如何为 AI 能力定价？",
  sources,
  sections,
  elapsed: 75,
  phase: "running",
};

interface RawResearchResponse {
  query: string;
  durationSec: number;
  docs: { key: string; host: string; heading: string; state: "read" | "reading" }[];
  chapters: {
    key: string;
    name: string;
    state: "done" | "writing";
    wordCount: number;
    refs: string[];
  }[];
}

describe("DeepResearchProgress", () => {
  it("渲染用户数据、键盘定位来源、触发深入研究与来源选中回调", async () => {
    const user = userEvent.setup();
    const deeperIds: string[] = [];
    const selectedSources: string[] = [];
    render(
      <DeepResearchProgress
        data={data}
        onDeeper={(id) => deeperIds.push(id)}
        onSourceSelect={(src) => selectedSources.push(src.id)}
      />,
    );

    expect(screen.getByText("1:15")).toBeTruthy();
    await user.tab();
    await user.keyboard("{End}{Enter}");
    expect(screen.getByRole("tooltip").textContent).toContain("多档套餐组合");
    expect(selectedSources).toEqual(["b"]);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();

    await user.keyboard("{Home}");
    expect(screen.getByRole("tooltip").textContent).toContain("按月提供基础额度");

    await user.click(screen.getByRole("button", { name: /深入研究：主流计费模型/ }));
    expect(deeperIds).toEqual(["p"]);
  });

  it("通过 adapter 转换自有接口数据，并支持 formatValue 与 labels 覆盖", () => {
    const raw: RawResearchResponse = {
      query: "边缘节点延迟分析",
      durationSec: 128,
      docs: [{ key: "d1", host: "edge.dev", heading: "全球测速报告", state: "read" }],
      chapters: [{ key: "c1", name: "区域延迟分布", state: "done", wordCount: 2400, refs: ["d1"] }],
    };

    render(
      <DeepResearchProgress
        data={raw}
        adapter={(src: RawResearchResponse) => ({
          question: src.query,
          elapsed: src.durationSec,
          phase: "done",
          sources: src.docs.map((d) => ({
            id: d.key,
            domain: d.host,
            title: d.heading,
            status: d.state,
          })),
          sections: src.chapters.map((c) => ({
            id: c.key,
            title: c.name,
            status: c.state,
            words: c.wordCount,
            cites: c.refs,
          })),
        })}
        formatValue={(v) => `${(v / 1000).toFixed(1)}k`}
        labels={{ ready: "Report ready", wordsCount: (v) => `${v} words` }}
      />,
    );

    expect(screen.getByText("Report ready")).toBeTruthy();
    expect(screen.getByText("2.4k words")).toBeTruthy();
    expect(screen.getByText("全球测速报告")).toBeTruthy();
  });

  it("缺失数据时进入空态，加载态与错误态保持头部可见并支持 onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <DeepResearchProgress title="深度研究任务" labels={{ empty: "尚未发起研究" }} />,
    );

    expect(screen.getByText("深度研究任务")).toBeTruthy();
    expect(screen.getByText("尚未发起研究")).toBeTruthy();

    rerender(<DeepResearchProgress title="深度研究任务" status="loading" />);
    const region = screen.getByRole("region");
    expect(region.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("深度研究任务")).toBeTruthy();

    rerender(
      <DeepResearchProgress
        title="深度研究任务"
        status="error"
        error="检索服务超时"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("检索服务超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持受控 activeSourceId 以及停止/打开报告回调与未提供回调时不渲染按钮", async () => {
    const user = userEvent.setup();
    const events: string[] = [];
    const onActiveChange = vi.fn<(id: string | null) => void>();

    const { rerender } = render(
      <DeepResearchProgress
        data={data}
        activeSourceId="a"
        onActiveSourceIdChange={onActiveChange}
        onStop={() => events.push("stop")}
      />,
    );
    expect(screen.getByRole("tooltip").textContent).toContain("按月提供基础额度");

    await user.click(screen.getByRole("button", { name: "停止" }));
    expect(events).toEqual(["stop"]);

    rerender(<DeepResearchProgress data={data} phase="stopped" />);
    expect(screen.getByText("已停止")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "停止" })).toBeNull();

    rerender(<DeepResearchProgress data={data} phase="done" />);
    expect(screen.queryByRole("button", { name: "打开报告" })).toBeNull();

    rerender(<DeepResearchProgress data={data} phase="done" onOpen={() => events.push("open")} />);
    await user.click(screen.getByRole("button", { name: "打开报告" }));
    expect(events).toEqual(["stop", "open"]);
  });
});

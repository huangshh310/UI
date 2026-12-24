import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type TestimonialItem, TestimonialWall } from "../../index.js";

const SAMPLE_ITEMS: readonly TestimonialItem[] = [
  {
    id: "t1",
    quote: "组件默认间距与深浅色规范非常克制，评审周期缩短了一半。",
    name: "林澈",
    role: "产品设计师",
    company: "北峰科技",
    rating: 5,
    verified: true,
    avatar: "https://cdn.example.com/lin.jpg",
  },
  {
    id: "t2",
    quote: "单文件导出与零多余依赖让我们在五分钟内完成了包体积审计。",
    name: "周宁",
    role: "前端架构师",
    company: "流明云算",
    rating: 5,
    verified: true,
  },
  {
    id: "t3",
    quote: "窄屏容器查询适配到位，320px 视口下依然保持干净利落。",
    name: "沈砚",
    role: "移动研发负责人",
    company: "晴空互动",
    rating: 4,
  },
  {
    id: "t4",
    quote: "键盘焦点环与读屏语义默认完备，省去了大量回归补丁。",
    name: "许明",
    role: "设计工程经理",
    company: "星澜软件",
    rating: 5,
  },
];

describe("TestimonialWall", () => {
  afterEach(() => {
    cleanup();
  });

  it("渲染标题、星级、认证徽章、克隆组 aria-hidden 及图片失败自动回退首字母", () => {
    const { container } = render(
      <TestimonialWall
        eyebrow="客户评价"
        title="深受研发与产品团队信赖"
        items={SAMPLE_ITEMS}
        columns={3}
        label="产品团队真实评价"
      />,
    );

    expect(screen.getByRole("region", { name: "产品团队真实评价" })).toBeTruthy();
    expect(screen.getByText("深受研发与产品团队信赖")).toBeTruthy();
    expect(screen.getAllByText("林澈").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("评分 5 / 5").length).toBeGreaterThanOrEqual(1);

    const hiddenSets = container.querySelectorAll('[data-tw-set][aria-hidden="true"]');
    expect(hiddenSets.length).toBeGreaterThanOrEqual(2);

    const primarySet = container.querySelector('[data-tw-set="0"]');
    if (!primarySet) throw new Error("missing primary testimonial set");
    const img = primarySet.querySelector('img[src="https://cdn.example.com/lin.jpg"]');
    if (!img) throw new Error("missing avatar image");
    fireEvent.error(img);
    expect(primarySet.querySelector('img[src="https://cdn.example.com/lin.jpg"]')).toBeNull();
  });

  it("支持点击卡片触发回调以及垂直指针拖拽擦洗状态切换", () => {
    const onSelectItem = vi.fn<(item: TestimonialItem, index: number) => void>();
    const { container } = render(
      <TestimonialWall items={SAMPLE_ITEMS} columns={2} onSelectItem={onSelectItem} />,
    );

    const cardBtn = screen.getByRole("button", { name: /周宁/ });
    fireEvent.click(cardBtn);
    expect(onSelectItem).toHaveBeenCalledTimes(1);
    expect(onSelectItem.mock.calls[0]?.[0].name).toBe("周宁");

    const col = container.querySelector("[data-tw-col]");
    if (!col) throw new Error("missing column");
    fireEvent.pointerDown(col, { button: 0, pointerId: 1, pointerType: "mouse", clientY: 200 });
    fireEvent.pointerMove(col, { pointerId: 1, pointerType: "mouse", clientY: 120 });
    expect(col.getAttribute("data-dragging")).toBe("true");
    fireEvent.pointerUp(col, { pointerId: 1, pointerType: "mouse", clientY: 120 });
    expect(col.getAttribute("data-dragging")).toBeNull();
  });

  it("支持通过 adapter 接入外部评价数据以及空态与错误重试视图", () => {
    interface ReviewPayload {
      heading: string;
      reviews: { body: string; author: string; org: string; score: number }[];
    }

    const payload: ReviewPayload = {
      heading: "来自社区的反馈",
      reviews: [
        { body: "迁移成本很低，文档和源码一致。", author: "陆遥", org: "云杉工场", score: 5 },
      ],
    };

    render(
      <TestimonialWall
        data={payload}
        adapter={(source) => ({
          title: source.heading,
          items: source.reviews.map((r) => ({
            quote: r.body,
            name: r.author,
            company: r.org,
            rating: r.score,
          })),
        })}
      />,
    );

    expect(screen.getByText("来自社区的反馈")).toBeTruthy();
    expect(screen.getAllByText("陆遥").length).toBeGreaterThanOrEqual(1);

    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<TestimonialWall items={[]} status="empty" />);
    expect(screen.getByText("暂无客户评价")).toBeTruthy();

    rerender(
      <TestimonialWall items={[]} status="error" error="评价数据拉取失败" onRetry={onRetry} />,
    );
    expect(screen.getByText("评价数据拉取失败")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

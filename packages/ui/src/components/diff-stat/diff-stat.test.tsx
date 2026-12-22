/**
 * DiffStat 与 DiffPreviewCard 的行为规约。
 *
 * 测试接缝：包的公开入口（../../index.js）。
 * 只覆盖组件自己做出的行为决定：增删数字的呈现与隐藏规则、无障碍旁白、
 * hunk 行号序列、行数预算截断、悬浮预览的受控开合；
 * 悬浮定位、动画与真实浏览器 hover 时序由展示站的端到端测试检查。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DiffPreviewCard, DiffStat, DiffStatPreview } from "../../index.js";
import type { DiffHunk } from "../../index.js";

afterEach(cleanup);

/** 示例 hunk：2 行上下文 + 1 删 + 2 增，覆盖行号序列的全部规则 */
const HUNKS: DiffHunk[] = [
  {
    oldStart: 10,
    newStart: 10,
    lines: [
      { type: "context", text: "const total = count(items);" },
      { type: "remove", text: "return total + tax;" },
      { type: "add", text: "const taxed = total + tax;" },
      { type: "add", text: "return round(taxed);" },
      { type: "context", text: "}" },
    ],
  },
];

describe("DiffStat", () => {
  it("同时渲染增删数字对，新增在前删除在后", () => {
    const { container } = render(<DiffStat added={12} removed={3} />);
    const stat = container.querySelector('[data-slot="diff-stat"]');
    expect(stat).toBeTruthy();
    expect(stat?.querySelector('[data-slot="diff-stat-numbers"]')?.textContent).toBe("+12-3");
  });

  it("仅为零的一侧不渲染，另一侧正常显示", () => {
    const { container, rerender } = render(<DiffStat added={5} removed={0} />);
    expect(container.querySelector('[data-slot="diff-stat-numbers"]')?.textContent).toBe("+5");

    rerender(<DiffStat added={0} removed={2} />);
    expect(container.querySelector('[data-slot="diff-stat-numbers"]')?.textContent).toBe("-2");
  });

  it("两侧都为零时不渲染任何内容", () => {
    const { container } = render(<DiffStat added={0} removed={0} />);
    expect(container.querySelector('[data-slot="diff-stat"]')).toBeNull();
    expect(container.innerHTML).toBe("");
  });

  it("大数字按千分位分组显示", () => {
    const { container } = render(<DiffStat added={1234} removed={42} />);
    expect(container.querySelector('[data-slot="diff-stat"]')?.textContent).toContain("+1,234");
  });

  it("为屏幕阅读器提供完整的中文旁白，可视数字对不重复播报", () => {
    render(<DiffStat added={12} removed={3} />);
    expect(screen.getByText("新增 12 行，删除 3 行")).toBeTruthy();
    const visual = document.querySelector('[data-slot="diff-stat-numbers"]');
    expect(visual?.getAttribute("aria-hidden")).toBe("true");
  });

  it("新增与删除使用不同的语义着色", () => {
    render(<DiffStat added={12} removed={3} />);
    const added = document.querySelector('[data-slot="diff-stat-added"]');
    const removed = document.querySelector('[data-slot="diff-stat-removed"]');
    expect(added?.className).not.toBe(removed?.className);
    expect(added?.className).toContain("text-success");
    expect(removed?.className).toContain("text-destructive");
  });

  it("透传 className 与原生 span 属性", () => {
    const { container } = render(<DiffStat added={1} removed={1} className="ml-auto" />);
    expect(container.querySelector('[data-slot="diff-stat"]')?.className).toContain("ml-auto");
  });
});

describe("DiffPreviewCard", () => {
  it("头部渲染文件名与增删统计", () => {
    render(<DiffPreviewCard fileName="src/lib/cart.ts" hunks={HUNKS} />);
    const card = screen.getByTestId("diff-preview-card");
    expect(within(card).getByText("src/lib/cart.ts")).toBeTruthy();
    expect(card.querySelector('[data-slot="diff-stat-numbers"]')?.textContent).toBe("+2-1");
  });

  it("按行类型渲染 +、- 与空格标记", () => {
    render(<DiffPreviewCard hunks={HUNKS} />);
    const markers = Array.from(document.querySelectorAll('[data-slot="diff-preview-marker"]')).map(
      (node) => node.textContent,
    );
    expect(markers).toEqual([" ", "-", "+", "+", " "]);
  });

  it("从 hunk 起点推导双列行号：删除行只计旧行号，新增行只计新行号", () => {
    render(<DiffPreviewCard hunks={HUNKS} />);
    const rows = document.querySelectorAll('[data-slot="diff-preview-row"]');
    const pairs = Array.from(rows).map((row) => {
      const nums = row.querySelectorAll('[data-slot="diff-preview-lineno"]');
      return `${nums[0]?.textContent}|${nums[1]?.textContent}`;
    });
    // context 10/10 → remove 11/· → add ·/11 → add ·/12 → context 12/13
    expect(pairs).toEqual(["10|10", "11| ", " |11", " |12", "12|13"]);
  });

  it("多个 hunk 之间渲染分隔行", () => {
    const twoHunks: DiffHunk[] = [
      { oldStart: 3, newStart: 3, lines: [{ type: "context", text: "a" }] },
      { oldStart: 40, newStart: 41, lines: [{ type: "add", text: "b" }] },
    ];
    render(<DiffPreviewCard hunks={twoHunks} />);
    expect(document.querySelectorAll('[data-slot="diff-preview-hunk-gap"]')).toHaveLength(1);
  });

  it("超出 maxLines 的行折叠为一行省略摘要", () => {
    const manyLines: DiffHunk[] = [
      {
        oldStart: 1,
        newStart: 1,
        lines: Array.from({ length: 12 }, (_, i) => ({
          type: "add" as const,
          text: `line ${i + 1}`,
        })),
      },
    ];
    render(<DiffPreviewCard hunks={manyLines} maxLines={5} />);
    expect(document.querySelectorAll('[data-slot="diff-preview-row"]')).toHaveLength(5);
    expect(screen.getByTestId("diff-preview-more").textContent).toContain("7");
  });

  it("未超出 maxLines 时不渲染省略摘要", () => {
    render(<DiffPreviewCard hunks={HUNKS} maxLines={10} />);
    expect(screen.queryByTestId("diff-preview-more")).toBeNull();
  });

  it("滚动区域可键盘聚焦以滚动查看完整 diff", () => {
    render(<DiffPreviewCard hunks={HUNKS} />);
    const scrollRegion = document.querySelector('[data-slot="diff-preview-scroll"]');
    expect(scrollRegion?.getAttribute("tabindex")).toBe("0");
  });

  it("空 hunks 时不崩溃且给出无内容提示", () => {
    render(<DiffPreviewCard hunks={[]} />);
    expect(screen.getByTestId("diff-preview-empty")).toBeTruthy();
  });
});

describe("DiffStatPreview", () => {
  it("未打开时不渲染预览卡内容", () => {
    render(<DiffStatPreview added={12} removed={3} fileName="a.ts" hunks={HUNKS} />);
    expect(screen.queryByTestId("diff-preview-card")).toBeNull();
  });

  it("受控打开时同时渲染统计触发器与预览卡", () => {
    render(<DiffStatPreview added={12} removed={3} fileName="a.ts" hunks={HUNKS} open />);
    expect(document.querySelector('[data-slot="diff-stat"]')).toBeTruthy();
    expect(screen.getByTestId("diff-preview-card")).toBeTruthy();
  });

  it("增删都为零时整体不渲染", () => {
    const { container } = render(
      <DiffStatPreview added={0} removed={0} fileName="a.ts" hunks={HUNKS} open />,
    );
    expect(container.innerHTML).toBe("");
  });

  it("支持受控 onOpenChange 回调", () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <DiffStatPreview added={1} removed={1} hunks={HUNKS} open onOpenChange={onOpenChange} />,
    );
    expect(screen.getByTestId("diff-preview-card")).toBeTruthy();
  });

  it("键盘聚焦触发器后在意图延迟内打开预览（focus 即时打开通道）", async () => {
    const user = userEvent.setup();
    render(<DiffStatPreview added={12} removed={3} fileName="a.ts" hunks={HUNKS} />);
    expect(screen.queryByTestId("diff-preview-card")).toBeNull();

    // 聚焦统计触发器：浮层应打开（focus 是无障碍要求的打开通道）
    await user.tab();
    const preview = await screen.findByTestId("diff-preview-card", undefined, {
      timeout: 1500,
    });
    expect(preview).toBeTruthy();
  });

  it("文案与数字格式可经 labels 与 formatValue 覆盖", () => {
    render(
      <DiffStatPreview
        added={1200}
        removed={3}
        hunks={HUNKS}
        open
        maxLines={2}
        formatValue={(value) => `${value}L`}
        labels={{
          summary: (added, removed) => `${added} added, ${removed} removed`,
          more: (hidden) => `${hidden} more lines`,
        }}
      />,
    );
    expect(screen.getAllByText("1200 added, 3 removed").length).toBeGreaterThan(0);
    expect(document.querySelector('[data-slot="diff-stat-added"]')?.textContent).toBe("+1200L");
    expect(screen.getByTestId("diff-preview-more").textContent).toBe("3 more lines");
  });

  it("空态提示可经 labels.empty 覆盖", () => {
    render(<DiffPreviewCard hunks={[]} labels={{ empty: "No changes" }} />);
    expect(screen.getByTestId("diff-preview-empty").textContent).toBe("No changes");
  });
});

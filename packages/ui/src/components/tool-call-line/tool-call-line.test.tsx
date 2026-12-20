/**
 * ToolCallLine 与 ToolCallLineGroup 的行为规约。
 * 只覆盖组件自己做出的行为决定：动词时态承载生命周期、中英文文案表、
 * 错误态着色、计时文本的免重渲染走字、连续调用的汇总折叠与 labels 文案覆盖；
 * shimmer 扫光的视觉效果由展示站端到端测试覆盖。
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToolCallLine, ToolCallLineGroup, summarizeToolCalls } from "../../index.js";
import type { ToolCallLineStatus, ToolCallSummaryItem, ToolCallVerb } from "../../index.js";

/** 读取行内容中的动词+宾语文本节点 */
const getLabel = (container: HTMLElement): HTMLElement | null =>
  container.querySelector<HTMLElement>('[data-slot="tool-call-line-label"]');

const getMeta = (container: HTMLElement): HTMLElement | null =>
  container.querySelector<HTMLElement>('[data-slot="tool-call-line-meta"]');

afterEach(cleanup);

describe("ToolCallLine 动词时态", () => {
  it("进行中动词使用现在进行时，宾语紧随其后", () => {
    const { container } = render(<ToolCallLine verb="run" object="npm test" status="running" />);
    expect(getLabel(container)?.textContent).toBe("Running npm test");
  });

  it.each<[ToolCallVerb, string]>([
    ["run", "Ran"],
    ["search", "Searched"],
    ["read", "Read"],
    ["write", "Wrote"],
    ["edit", "Edited"],
    ["think", "Thought"],
    ["other", "Used"],
  ])("完成态 %s 使用过去时 %s", (verb, past) => {
    const { container } = render(<ToolCallLine verb={verb} object="foo.ts" status="done" />);
    expect(getLabel(container)?.textContent).toBe(`${past} foo.ts`);
  });

  it.each<[ToolCallVerb, string]>([
    ["run", "Running"],
    ["search", "Searching"],
    ["read", "Reading"],
    ["write", "Writing"],
    ["edit", "Editing"],
    ["think", "Thinking"],
    ["other", "Using"],
  ])("进行中 %s 使用现在进行时 %s", (verb, present) => {
    const { container } = render(<ToolCallLine verb={verb} object="foo" status="running" />);
    expect(getLabel(container)?.textContent).toBe(`${present} foo`);
  });

  it("中文 locale 使用中文时态表", () => {
    const { container } = render(
      <ToolCallLine verb="edit" object="button.tsx" status="running" locale="zh" />,
    );
    expect(getLabel(container)?.textContent).toBe("正在编辑 button.tsx");
    cleanup();
    const done = render(<ToolCallLine verb="run" object="pnpm test" status="done" locale="zh" />);
    expect(getLabel(done.container)?.textContent).toBe("已运行 pnpm test");
  });

  it("无宾语时只渲染动词", () => {
    const { container } = render(<ToolCallLine verb="think" status="done" />);
    expect(getLabel(container)?.textContent).toBe("Thought");
  });
});

describe("ToolCallLine 状态表现", () => {
  it("进行中态启用 shimmer 扫光包装，完成态不启用", () => {
    const running = render(<ToolCallLine verb="search" object="docs" status="running" />);
    expect(running.container.querySelector('[data-slot="shimmer"]')).toBeTruthy();
    cleanup();
    const done = render(<ToolCallLine verb="search" object="docs" status="done" />);
    expect(done.container.querySelector('[data-slot="shimmer"]')).toBeNull();
  });

  it("错误态以 destructive 着色并渲染错误图标", () => {
    const { container } = render(<ToolCallLine verb="run" object="npm test" status="error" />);
    const root = container.querySelector('[data-slot="tool-call-line"]');
    expect(root?.getAttribute("data-status")).toBe("error");
    expect(root?.className).toContain("text-destructive");
    expect(container.querySelector('[data-slot="tool-call-line-icon"] svg')).toBeTruthy();
  });

  it("默认按动词渲染图标，icon 属性可覆盖", () => {
    const { container } = render(<ToolCallLine verb="search" object="docs" status="done" />);
    expect(container.querySelector('[data-slot="tool-call-line-icon"] svg')).toBeTruthy();
  });

  it("hover 提亮由整行 group-hover 类承担，行保持 muted 基色", () => {
    const { container } = render(<ToolCallLine verb="read" object="a.ts" status="done" />);
    const root = container.querySelector('[data-slot="tool-call-line"]');
    expect(root?.className).toContain("text-muted-foreground");
    expect(root?.className).toContain("hover:text-foreground");
  });
});

describe("ToolCallLine 计时 meta", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-12T10:00:00Z"));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("进行中且带 startedAt 时渲染秒级走字计时，随共享 tick 直写 DOM", () => {
    const startedAt = Date.now();
    const { container } = render(
      <ToolCallLine verb="run" object="npm test" status="running" startedAt={startedAt} />,
    );
    const meta = getMeta(container);
    expect(meta?.textContent).toBe("· 0s");

    act(() => {
      vi.advanceTimersByTime(12_000);
    });
    expect(meta?.textContent).toBe("· 12s");
  });

  it("计时文本装饰性不播报：计时 span 带 aria-hidden", () => {
    const { container } = render(
      <ToolCallLine verb="run" object="npm test" status="running" startedAt={Date.now()} />,
    );
    const timer = getMeta(container)?.querySelector("span");
    expect(timer?.getAttribute("aria-hidden")).toBe("true");
  });

  it("完成态计时定格不走字", () => {
    const startedAt = Date.now();
    const { container } = render(
      <ToolCallLine verb="run" object="npm test" status="done" startedAt={startedAt} />,
    );
    const meta = getMeta(container);
    expect(meta?.textContent).toBe("· 0s");
    act(() => {
      vi.advanceTimersByTime(12_000);
    });
    expect(meta?.textContent).toBe("· 0s");
  });

  it("分钟级耗时按 m ss 格式化", () => {
    const startedAt = Date.now() - 65_000;
    const { container } = render(
      <ToolCallLine verb="run" object="build" status="running" startedAt={startedAt} />,
    );
    expect(getMeta(container)?.textContent).toBe("· 1m 05s");
  });

  it("无 startedAt 时不渲染计时；meta 文本原样展示", () => {
    const { container } = render(
      <ToolCallLine verb="run" object="npm test" status="done" meta="3 files" />,
    );
    expect(getMeta(container)?.textContent).toBe("3 files");
    cleanup();
    const none = render(<ToolCallLine verb="run" object="npm test" status="done" />);
    expect(getMeta(none.container)).toBeNull();
  });
});

describe("summarizeToolCalls 汇总", () => {
  it("按动词聚合计数，保留首次出现顺序", () => {
    const summary = summarizeToolCalls([
      { verb: "run", status: "done" },
      { verb: "edit", status: "done" },
      { verb: "run", status: "done" },
    ]);
    expect(summary.text).toBe("Ran 2 commands, Edited 1 file");
    expect(summary.total).toBe(3);
  });

  it("英文单复数：单数不带 s", () => {
    expect(summarizeToolCalls([{ verb: "run", status: "done" }]).text).toBe("Ran 1 command");
    expect(summarizeToolCalls([{ verb: "edit", status: "done" }]).text).toBe("Edited 1 file");
  });

  it("中文汇总使用中文量词", () => {
    const summary = summarizeToolCalls(
      [
        { verb: "run", status: "done" },
        { verb: "run", status: "done" },
        { verb: "edit", status: "done" },
      ],
      "zh",
    );
    expect(summary.text).toBe("运行了 2 条命令，编辑了 1 个文件");
  });

  it("进行中的条目以进行时态单列一段", () => {
    const summary = summarizeToolCalls([
      { verb: "edit", status: "done" },
      { verb: "run", status: "running" },
    ]);
    expect(summary.text).toBe("Edited 1 file, Running 1 command");
    expect(summary.running).toBe(true);
  });

  it("错误条目计入动词计数并追加失败计数后缀", () => {
    const summary = summarizeToolCalls([
      { verb: "run", status: "done" },
      { verb: "run", status: "error" },
    ]);
    expect(summary.text).toBe("Ran 2 commands (1 failed)");
    expect(summary.hasError).toBe(true);
  });

  it("单条带宾语时直接落成过去时整句", () => {
    expect(summarizeToolCalls([{ verb: "run", object: "npm test", status: "done" }]).text).toBe(
      "Ran npm test",
    );
  });

  it("空数组产出空文本", () => {
    expect(summarizeToolCalls([]).text).toBe("");
  });
});

describe("ToolCallLineGroup", () => {
  it("渲染汇总行：文本为聚合结果，不渲染逐条明细", () => {
    const { container } = render(
      <ToolCallLineGroup
        items={[
          { verb: "run", object: "npm test", status: "done" },
          { verb: "run", object: "npm build", status: "done" },
          { verb: "edit", object: "a.ts", status: "done" },
        ]}
      />,
    );
    const group = container.querySelector('[data-slot="tool-call-line-group"]');
    expect(group).toBeTruthy();
    expect(getLabel(container)?.textContent).toBe("Ran 2 commands, Edited 1 file");
    expect(container.querySelectorAll('[data-slot="tool-call-line"]')).toHaveLength(0);
  });

  it("组内含错误条目时整行 destructive 着色", () => {
    const { container } = render(
      <ToolCallLineGroup
        items={[
          { verb: "run", status: "done" },
          { verb: "run", status: "error" },
        ]}
      />,
    );
    const group = container.querySelector('[data-slot="tool-call-line-group"]');
    expect(group?.className).toContain("text-destructive");
  });

  it("组内含进行中条目时启用扫光", () => {
    const { container } = render(
      <ToolCallLineGroup items={[{ verb: "run", status: "running" }]} />,
    );
    expect(container.querySelector('[data-slot="shimmer"]')).toBeTruthy();
  });
});

describe("labels 覆盖", () => {
  const JA_VERBS: Record<ToolCallLineStatus, string> = {
    running: "実行中",
    done: "実行済み",
    error: "実行失敗",
  };

  it("labels.verb 覆盖内置时态表并收到动词键与状态", () => {
    const verb = vi.fn<(verb: ToolCallVerb, status: ToolCallLineStatus) => string>(
      (_verb, status) => JA_VERBS[status],
    );
    render(<ToolCallLine verb="run" object="pnpm test" status="error" labels={{ verb }} />);

    expect(screen.getByText("実行失敗 pnpm test")).toBeTruthy();
    expect(verb).toHaveBeenCalledWith("run", "error");
  });

  it("labels.summary 覆盖汇总文本，状态着色仍按条目推导", () => {
    const items: ToolCallSummaryItem[] = [
      { verb: "edit", status: "done" },
      { verb: "edit", status: "error" },
    ];
    const { container } = render(
      <ToolCallLineGroup items={items} labels={{ summary: (list) => `${list.length} 件の編集` }} />,
    );

    expect(screen.getByText("2 件の編集")).toBeTruthy();
    const group = container.querySelector('[data-slot="tool-call-line-group"]');
    expect(group?.className).toContain("text-destructive");
  });
});

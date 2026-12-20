/**
 * ContextWindow 的行为规约：覆盖用户数据渲染、adapter 转换、loading / empty / error 与重试、
 * 业务回调门控（未提供回调不渲染入口）、受控/非受控展开、异步压缩播报与 labels / formatValue 覆盖。
 */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextWindow, type ContextPart, type ContextWindowData } from "../../index.js";

const parts: ContextPart[] = [
  { id: "sys", label: "系统提示", tokens: 100, locked: true },
  {
    id: "files",
    label: "文件",
    tokens: 800,
    items: [{ id: "f", label: "tax.ts", tokens: 300 }],
  },
  { id: "chat", label: "对话", tokens: 500, compact: true },
];

const baseData: ContextWindowData = {
  limit: 1000,
  model: "matt-pro",
  parts,
};

afterEach(cleanup);

describe("ContextWindow 数据渲染与回调门控", () => {
  it("明细优先计数；未提供 onRemoveItem / onCompact / onAction 时不渲染动作入口", async () => {
    const user = userEvent.setup();
    render(<ContextWindow data={baseData} />);

    expect(screen.getByText(/已用 900 \/ 1K tokens，占比 90%/)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("剩余 100");
    expect(screen.queryByRole("button", { name: /压缩/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "新建会话" })).toBeNull();

    await user.click(screen.getByRole("button", { name: /文件/ }));
    expect(screen.getByText("tax.ts")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /移除/ })).toBeNull();
  });

  it("提供 onRemoveItem 时渲染移除按钮并发出载荷，锁定分组不可移除，受控与非受控展开均生效", async () => {
    const user = userEvent.setup();
    const onRemoveItem = vi.fn<(partId: string, itemId: string) => void>();
    const onExpandedChange = vi.fn<(ids: string[]) => void>();

    const { rerender } = render(
      <ContextWindow
        data={{ limit: 900, parts }}
        defaultExpanded={["files"]}
        onExpandedChange={onExpandedChange}
        onRemoveItem={onRemoveItem}
      />,
    );

    const removeBtn = screen.getByRole("button", { name: "移除 tax.ts" });
    await user.click(removeBtn);
    expect(onRemoveItem).toHaveBeenCalledWith("files", "f");
    expect(removeBtn.isConnected).toBe(true);

    await user.click(screen.getByRole("button", { name: /文件/ }));
    expect(onExpandedChange).toHaveBeenCalledWith([]);

    rerender(
      <ContextWindow
        data={{ limit: 200, parts: [{ ...parts[1]!, locked: true }] }}
        expanded={["files"]}
        onRemoveItem={onRemoveItem}
      />,
    );
    expect(screen.queryByRole("button", { name: /移除/ })).toBeNull();
    expect(screen.getByText(/已用 300 \/ 200 tokens/)).toBeTruthy();
  });

  it("压缩被拒绝后允许重试，按调用方返回的用量播报节省量，并支持 onAction 回调", async () => {
    const user = userEvent.setup();
    let resolve!: () => void;
    const promise = new Promise<void>((done) => {
      resolve = done;
    });
    const onCompact = vi
      .fn<(id: string) => Promise<void>>()
      .mockRejectedValueOnce(new Error("failed"))
      .mockReturnValue(promise);
    const onAction = vi.fn<() => void>();

    const { rerender } = render(
      <ContextWindow
        data={baseData}
        onCompact={onCompact}
        actionLabel="开启新对话"
        onAction={onAction}
      />,
    );

    const compactBtn = screen.getByRole("button", { name: "压缩 对话" });
    await user.click(compactBtn);
    expect(screen.getByRole("status").textContent).toBe("压缩失败，请重试");

    await user.click(compactBtn);
    await user.click(compactBtn);
    expect(onCompact).toHaveBeenCalledTimes(2);

    rerender(
      <ContextWindow
        data={{ limit: 1000, parts: [{ ...parts[2]!, tokens: 150 }] }}
        onCompact={onCompact}
        actionLabel="开启新对话"
        onAction={onAction}
      />,
    );
    resolve();
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("已释放 350 tokens"));

    await user.click(screen.getByRole("button", { name: "开启新对话" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

describe("ContextWindow 适配、状态与文案覆盖", () => {
  it("支持 adapter 转换源数据、formatValue 与 labels 覆盖及原生属性透传", () => {
    interface RawWindowApi {
      modelId: string;
      maxTokens: number;
      buckets: { key: string; name: string; count: number }[];
    }
    const raw: RawWindowApi = {
      modelId: "claude-sonnet",
      maxTokens: 100_000,
      buckets: [{ key: "chat", name: "Conversation", count: 40_000 }],
    };

    render(
      <ContextWindow
        title="Token Budget"
        data={raw}
        adapter={(src) => ({
          limit: src.maxTokens,
          model: src.modelId,
          parts: src.buckets.map((b) => ({ id: b.key, label: b.name, tokens: b.count })),
        })}
        formatValue={(v) => `${Math.round(v / 1000)}k`}
        labels={{
          freeStatus: (left) => `${left} remaining`,
          ofLimit: (limit) => `of ${limit}`,
        }}
        data-testid="cw-root"
        style={{ maxWidth: 420 }}
      />,
    );

    const root = screen.getByTestId("cw-root");
    expect(root.getAttribute("data-slot")).toBe("context-window");
    expect(root.style.maxWidth).toBe("420px");
    expect(screen.getByText("Token Budget")).toBeTruthy();
    expect(screen.getByText("claude-sonnet")).toBeTruthy();
    expect(screen.getByText("of 100k")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("60k remaining");
  });

  it("缺省数据进入空态，支持 loading 与 error 状态及 onRetry，标题栏始终可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender, container } = render(<ContextWindow title="会话上下文" model="matt-pro" />);

    expect(screen.getByText("会话上下文")).toBeTruthy();
    expect(screen.getByText("matt-pro")).toBeTruthy();
    expect(screen.getByText("暂无上下文占用数据")).toBeTruthy();

    rerender(<ContextWindow title="会话上下文" status="loading" />);
    expect(container.querySelector('[data-slot="context-window"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <ContextWindow title="会话上下文" status="error" error="统计拉取失败" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("统计拉取失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

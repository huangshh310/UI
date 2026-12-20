/**
 * DataState 的行为规约。测试接缝：@matt-ui/ui 公开入口。
 */
import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DataState, resolveDataStatus, useAdaptedData } from "../../index.js";

afterEach(cleanup);

describe("DataState", () => {
  it("成功态直接渲染内容，不包裹额外节点", () => {
    render(
      <DataState status="success">
        <p>真实数据</p>
      </DataState>,
    );
    expect(screen.getByText("真实数据")).toBeTruthy();
    expect(document.querySelector('[data-slot="data-state"]')).toBeNull();
  });

  it("加载态标记 aria-busy 并提供读屏文案，文案可覆盖", () => {
    render(<DataState status="loading" labels={{ loading: "正在同步用量" }} />);
    expect(document.querySelector('[aria-busy="true"]')).toBeTruthy();
    expect(screen.getByText("正在同步用量")).toBeTruthy();
  });

  it("错误态展示错误信息并在提供 onRetry 时调用重试", async () => {
    const user = userEvent.setup();
    let retries = 0;
    render(
      <DataState
        status="error"
        error="接口超时"
        onRetry={() => {
          retries += 1;
        }}
        labels={{ retry: "再试一次" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("接口超时");
    await user.click(screen.getByRole("button", { name: "再试一次" }));
    expect(retries).toBe(1);
  });

  it("未提供 onRetry 时错误态不渲染重试按钮", () => {
    render(<DataState status="error" />);
    expect(screen.getByRole("alert").textContent).toContain("加载失败");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("空态默认展示文案，emptyState 可整体替换", () => {
    const { rerender } = render(<DataState status="empty" labels={{ empty: "本月没有用量" }} />);
    expect(screen.getByText("本月没有用量")).toBeTruthy();
    rerender(<DataState status="empty" emptyState={<a href="/plans">去开通套餐</a>} />);
    expect(screen.getByRole("link", { name: "去开通套餐" })).toBeTruthy();
  });
});

describe("resolveDataStatus", () => {
  it("显式状态优先，否则按数据是否为空推导", () => {
    expect(resolveDataStatus("loading", true)).toBe("loading");
    expect(resolveDataStatus(undefined, true)).toBe("empty");
    expect(resolveDataStatus(undefined, false)).toBe("success");
  });
});

describe("useAdaptedData", () => {
  it("用 adapter 把接口数据转换为组件数据模型，未提供 adapter 时原样返回", () => {
    interface UsageModel {
      total: number;
      categories: { label: string; value: number }[];
    }
    const api = { quota_total: 100, usage: [{ name: "对话", amount: 40 }] };
    const adapter = (source: typeof api): UsageModel => ({
      total: source.quota_total,
      categories: source.usage.map((row) => ({ label: row.name, value: row.amount })),
    });
    const adapted = renderHook(() =>
      useAdaptedData<UsageModel, typeof api>({ data: api, adapter }),
    );
    expect(adapted.result.current).toEqual({
      total: 100,
      categories: [{ label: "对话", value: 40 }],
    });

    const model: UsageModel = { total: 1, categories: [] };
    const direct = renderHook(() => useAdaptedData<UsageModel, UsageModel>({ data: model }));
    expect(direct.result.current).toBe(model);
  });
});

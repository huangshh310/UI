import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToolCallCard, ToolCallGroup } from "../../index.js";

afterEach(cleanup);

describe("ToolCallCard & ToolCallGroup", () => {
  it("汇总分组调用数与失败数，展开查看参数结果并触发失败重试", () => {
    const onRetry = vi.fn<() => void>();
    render(
      <ToolCallGroup defaultOpen>
        <ToolCallCard
          name="search_web"
          status="success"
          summary="检索定价文档"
          duration={1500}
          args={{ q: "CRM" }}
          result={{ hits: 3 }}
        />
        <ToolCallCard
          name="fetch_page"
          status="error"
          summary="读取页面超时"
          duration={1200}
          error="请求超过 8 秒未响应"
          onRetry={onRetry}
        />
      </ToolCallGroup>,
    );

    expect(screen.getByText("已调用 2 个工具")).toBeDefined();
    expect(screen.getByText(/1 失败/)).toBeDefined();
    expect(screen.getByText("请求超过 8 秒未响应")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /search_web/ }));
    expect(screen.getByText(/"hits": 3/)).toBeDefined();
  });
});

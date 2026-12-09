import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Marker, MarkerContent, MarkerIcon } from "../../index.js";

afterEach(cleanup);

describe("Marker", () => {
  it("渲染 default / separator / border 三种变体，separator 不使用 role='separator' 以保留可读文本", () => {
    render(
      <div>
        <Marker>读取 src/billing 下 14 个文件</Marker>
        <Marker variant="separator">规划阶段</Marker>
        <Marker variant="border">写入 3 个文件，共变更 128 行</Marker>
      </div>,
    );

    expect(screen.getByText("读取 src/billing 下 14 个文件")).toBeTruthy();
    const sep = screen.getByText("规划阶段");
    expect(sep.getAttribute("data-variant")).toBe("separator");
    expect(sep.getAttribute("role")).toBeNull();

    const bordered = screen.getByText("写入 3 个文件，共变更 128 行");
    expect(bordered.getAttribute("data-variant")).toBe("border");
  });

  it("支持 MarkerIcon 与 MarkerContent 组合，默认图标 slot 带 aria-hidden", () => {
    render(
      <Marker>
        <MarkerIcon data-testid="m-icon">
          <svg aria-hidden="true" />
        </MarkerIcon>
        <MarkerContent>已检出分支 fix/rate-limit-window</MarkerContent>
      </Marker>,
    );

    expect(screen.getByTestId("m-icon").getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByText("已检出分支 fix/rate-limit-window")).toBeTruthy();
  });

  it("通过 render 多态渲染为链接与按钮，并触发点击回调", async () => {
    const user = userEvent.setup();
    const onRevert = vi.fn<() => void>();

    render(
      <div>
        <Marker render={<a href="#pr-412" aria-label="查看合并请求 #412" />}>
          <MarkerContent>查看合并请求 #412</MarkerContent>
        </Marker>
        <Marker render={<button type="button" aria-label="撤回此次改动" onClick={onRevert} />}>
          <MarkerContent>撤回此次改动</MarkerContent>
        </Marker>
      </div>,
    );

    const link = screen.getByRole("link", { name: "查看合并请求 #412" });
    expect(link.getAttribute("href")).toBe("#pr-412");

    const btn = screen.getByRole("button", { name: "撤回此次改动" });
    await user.click(btn);
    expect(onRevert).toHaveBeenCalledTimes(1);
  });
});

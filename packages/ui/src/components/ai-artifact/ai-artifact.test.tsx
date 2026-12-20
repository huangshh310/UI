import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiArtifact, type AiArtifactTab } from "../../index.js";

afterEach(cleanup);

describe("AiArtifact", () => {
  it("支持在实时预览与源码视图之间切换并响应复制回调", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn<(code: string) => void>();

    const { container } = render(
      <AiArtifact
        title="定价卡片产物"
        data={{ code: "export const Price = () => <div>¥199</div>;" }}
        preview={<div>实时渲染的定价预览</div>}
        onCopy={onCopy}
      />,
    );

    expect(screen.getByText("实时渲染的定价预览")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "源码" }));
    expect(container.querySelector("code")?.textContent).toContain("export const Price");
    expect(container.querySelector("code")?.textContent?.match(/export const Price/g)).toHaveLength(
      1,
    );

    await user.click(screen.getByRole("button", { name: "复制源码" }));
    expect(onCopy).toHaveBeenCalledWith("export const Price = () => <div>¥199</div>;");
  });

  it("支持多版本胶囊切换、分栏对照布局与下载源码回调", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    const onDownload = vi.fn<(code: string) => void>();
    const onVersionChange = vi.fn<(ver: string) => void>();
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const { container } = render(
      <AiArtifact
        title="ReleaseCard.tsx"
        variant="split"
        versions={["v1", "v2"]}
        defaultVersion="v1"
        data={{ code: "export const ReleaseCard = () => null;" }}
        preview={<div>预览内容</div>}
        onVersionChange={onVersionChange}
        onDownload={onDownload}
      />,
    );

    expect(container.querySelector('[data-variant="split"]')).toBeTruthy();
    expect(screen.getByText("预览内容")).toBeTruthy();
    expect(container.querySelector("code")?.textContent).toContain("export const ReleaseCard");

    const v2Btn = screen.getByRole("button", { name: "v2" });
    await user.click(v2Btn);
    expect(v2Btn.getAttribute("aria-pressed")).toBe("true");
    expect(onVersionChange).toHaveBeenCalledWith("v2");

    await user.click(screen.getByRole("button", { name: "复制源码" }));
    expect(writeText).toHaveBeenCalledWith("export const ReleaseCard = () => null;");

    await user.click(screen.getByRole("button", { name: "下载源码" }));
    expect(onDownload).toHaveBeenCalledWith("export const ReleaseCard = () => null;");
  });

  it("不内置版本标签；未提供 onDownload 时不渲染下载按钮", () => {
    render(<AiArtifact title="Card.tsx" data={{ code: "a" }} />);
    expect(screen.queryByText(/React 19/)).toBeNull();
    expect(screen.queryByRole("button", { name: "下载源码" })).toBeNull();
  });

  it("adapter 把接口结构转换为产物数据", async () => {
    const user = userEvent.setup();
    const response = { file: { body: "body { margin: 0 }", lang: "css" } };
    const { container } = render(
      <AiArtifact
        title="reset.css"
        defaultTab="code"
        data={response}
        adapter={(source: typeof response) => ({
          code: source.file.body,
          language: source.file.lang,
        })}
      />,
    );
    expect(container.querySelector("code")?.textContent).toContain("body { margin: 0 }");
    await user.click(screen.getByRole("button", { name: "预览" }));
    expect(container.querySelector("code")).toBeNull();
  });

  it("无源码进入空态，加载与错误态保留标题栏并支持重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender, container } = render(
      <AiArtifact title="Card.tsx" labels={{ empty: "还没有生成产物" }} />,
    );
    expect(screen.getByText("还没有生成产物")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "复制源码" })).toBeNull();
    rerender(<AiArtifact title="Card.tsx" status="loading" />);
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy();
    expect(screen.getByText("Card.tsx")).toBeTruthy();
    rerender(<AiArtifact title="Card.tsx" status="error" error="生成中断" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("生成中断");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("labels 覆盖工具栏文案", () => {
    render(
      <AiArtifact
        title="Card.tsx"
        data={{ code: "a\nb" }}
        labels={{ preview: "Preview", code: "Code", copyCode: "Copy source" }}
      />,
    );
    expect(screen.getByRole("button", { name: "Preview" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Code" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copy source" })).toBeTruthy();
  });

  it("受控页签：只回调 onTabChange，由外部决定是否切换", async () => {
    const user = userEvent.setup();
    const tabs: AiArtifactTab[] = [];
    function Controlled() {
      const [tab, setTab] = useState<AiArtifactTab>("code");
      return (
        <AiArtifact
          title="Card.tsx"
          data={{ code: "const a = 1;" }}
          preview={<div>预览</div>}
          tab={tab}
          onTabChange={(next) => {
            tabs.push(next);
            setTab(next);
          }}
        />
      );
    }
    const { container } = render(<Controlled />);
    expect(container.querySelector("code")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "预览" }));
    expect(tabs).toEqual(["preview"]);
    expect(container.querySelector("code")).toBeNull();
  });
});

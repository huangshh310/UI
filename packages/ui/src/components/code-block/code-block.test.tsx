/**
 * CodeBlock 单元测试：验证文件名、语言徽章、行号、高亮/Diff 行、一键复制与长代码折叠。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CodeBlock } from "../../index.js";

afterEach(cleanup);

const SAMPLE_CODE = [
  'import { Button } from "@matt-ui/ui";',
  "",
  "export function App() {",
  '  return <Button variant="signal">发布</Button>;',
  "}",
].join("\n");

describe("CodeBlock", () => {
  it("渲染文件名、语言徽章、行号与高亮/Diff 行标记", () => {
    const { container } = render(
      <CodeBlock
        code={SAMPLE_CODE}
        filename="app.tsx"
        language="tsx"
        highlightLines={[4]}
        addedLines={[4]}
        removedLines={[1]}
      />,
    );

    expect(screen.getByText("app.tsx")).toBeTruthy();
    expect(screen.getByText("tsx")).toBeTruthy();
    expect(container.querySelector('[data-line="4"]')?.getAttribute("data-diff")).toBe("added");
    expect(container.querySelector('[data-line="1"]')?.getAttribute("data-diff")).toBe("removed");
    expect(container.querySelector('[data-line="4"]')?.getAttribute("data-highlight")).toBe("true");
  });

  it("支持复制按钮与长代码折叠展开", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const longCode = Array.from({ length: 12 }, (_, i) => `const line${i + 1} = ${i + 1};`).join(
      "\n",
    );

    const onCopy = vi.fn<(code: string) => void>();
    render(<CodeBlock code={longCode} filename="tokens.ts" maxVisibleLines={4} onCopy={onCopy} />);

    await user.click(screen.getByRole("button", { name: "复制代码" }));
    expect(writeText).toHaveBeenCalledWith(longCode);
    expect(onCopy).toHaveBeenCalledWith(longCode);
    expect(screen.getByText("已复制")).toBeTruthy();

    expect(screen.queryByText("const line12 = 12;")).toBeNull();
    await user.click(screen.getByRole("button", { name: /展开全部 12 行/ }));
    expect(screen.getByText(/line12/)).toBeTruthy();
  });

  it("受控展开状态只回调变更，labels 覆盖按钮与区域文案", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn<(expanded: boolean) => void>();
    const code = Array.from({ length: 6 }, (_, i) => `line ${i + 1}`).join("\n");
    const labels = {
      expand: (n: number) => `Show all ${n} lines`,
      collapse: "Collapse",
      viewport: () => "Source",
    };
    const view = render(
      <CodeBlock
        code={code}
        maxVisibleLines={2}
        expanded={false}
        onExpandedChange={onExpandedChange}
        labels={labels}
      />,
    );
    expect(screen.getByLabelText("Source").getAttribute("tabindex")).toBe("0");
    await user.click(screen.getByRole("button", { name: "Show all 6 lines" }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(view.container.querySelector('[data-line="6"]')).toBeNull();
    view.rerender(<CodeBlock code={code} maxVisibleLines={2} expanded labels={labels} />);
    expect(view.container.querySelector('[data-line="6"]')).toBeTruthy();
    expect(screen.getByRole("button", { name: "Collapse" })).toBeTruthy();
  });

  it("剪贴板写入失败时不显示成功反馈也不触发 onCopy", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .fn<(text: string) => Promise<void>>()
      .mockRejectedValue(new Error("denied"));
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const onCopy = vi.fn<(code: string) => void>();
    render(<CodeBlock code="echo 1" onCopy={onCopy} />);
    await user.click(screen.getByRole("button", { name: "复制代码" }));
    expect(onCopy).not.toHaveBeenCalled();
    expect(screen.queryByText("已复制")).toBeNull();
  });
});

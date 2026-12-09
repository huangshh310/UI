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

    render(<CodeBlock code={longCode} filename="tokens.ts" maxVisibleLines={4} />);

    await user.click(screen.getByRole("button", { name: "复制代码" }));
    expect(writeText).toHaveBeenCalledWith(longCode);
    expect(screen.getByText("已复制")).toBeTruthy();

    expect(screen.queryByText("const line12 = 12;")).toBeNull();
    await user.click(screen.getByRole("button", { name: /展开全部 12 行/ }));
    expect(screen.getByText(/line12/)).toBeTruthy();
  });
});

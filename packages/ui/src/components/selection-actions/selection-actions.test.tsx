import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SelectionActions } from "../../index.js";

afterEach(cleanup);

describe("SelectionActions", () => {
  it("支持快捷指令点击并回传指令标识与选中文本", () => {
    const onAction = vi.fn<(actionId: string, selectedText: string) => void>();
    render(
      <SelectionActions
        selectedText="开心果口味周末销量领先"
        actions={[
          { id: "explain", label: "解释" },
          { id: "improve", label: "润色" },
        ]}
        onAction={onAction}
      />,
    );

    const toolbar = screen.getByRole("toolbar", { name: "选中文本智能操作" });
    expect(toolbar.getAttribute("data-slot")).toBe("selection-actions");

    fireEvent.click(screen.getByRole("button", { name: "润色" }));
    expect(onAction).toHaveBeenCalledWith("improve", "开心果口味周末销量领先");
  });

  it("输入自然语言修改指令后提交并清空输入框", () => {
    const onSubmit = vi.fn<(instruction: string, selectedText: string) => void>();
    render(<SelectionActions selectedText="一段待改写文案" onSubmitInstruction={onSubmit} />);

    const input = screen.getByPlaceholderText("描述修改意图…") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "改成更简洁的语气" } });
    fireEvent.click(screen.getByRole("button", { name: "提交修改指令" }));

    expect(onSubmit).toHaveBeenCalledWith("改成更简洁的语气", "一段待改写文案");
    expect(input.value).toBe("");
  });

  it("支持 obsidian 表面质感、快捷键提示与 loading 加载态", () => {
    render(
      <SelectionActions
        selectedText="示例文本"
        surface="obsidian"
        loading
        actions={[{ id: "improve", label: "润色", shortcut: "⌘R" }]}
        onAction={vi.fn<(actionId: string, selectedText: string) => void>()}
      />,
    );

    const toolbar = screen.getByRole("toolbar", { name: "选中文本智能操作" });
    expect(toolbar.getAttribute("data-surface")).toBe("obsidian");
    expect(toolbar.getAttribute("data-loading")).toBe("true");
    expect(screen.getByRole("button", { name: "润色" }).hasAttribute("disabled")).toBe(true);
  });

  it("支持格式切换钮、下拉子菜单、内置复制与溢出更多菜单", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn<(actionId: string, selectedText: string) => void>();
    const onCopy = vi.fn<(selectedText: string) => void>();

    render(
      <SelectionActions
        selectedText="待处理选区"
        showCopy
        onAction={onAction}
        onCopy={onCopy}
        formatActions={[{ id: "bold", label: "加粗", iconOnly: true, active: true }]}
        actions={[
          {
            id: "tone",
            label: "语气",
            children: [
              { id: "tone:pro", label: "专业正式" },
              { id: "tone:friendly", label: "友好自然" },
            ],
          },
        ]}
        moreActions={[{ id: "summarize", label: "提炼要点" }]}
      />,
    );

    const boldBtn = screen.getByRole("button", { name: "加粗" });
    expect(boldBtn.getAttribute("aria-pressed")).toBe("true");
    await user.click(boldBtn);
    expect(onAction).toHaveBeenCalledWith("bold", "待处理选区");

    await user.click(screen.getByRole("button", { name: "语气" }));
    await user.click(await screen.findByRole("menuitem", { name: "专业正式" }));
    expect(onAction).toHaveBeenCalledWith("tone:pro", "待处理选区");

    await user.click(screen.getByRole("button", { name: "复制选中文本" }));
    expect(onCopy).toHaveBeenCalledWith("待处理选区");

    await user.click(screen.getByRole("button", { name: "更多操作" }));
    await user.click(await screen.findByRole("menuitem", { name: "提炼要点" }));
    expect(onAction).toHaveBeenCalledWith("summarize", "待处理选区");
  });

  it("未提供回调时不渲染动作按钮与指令输入框，也不内置默认动作", () => {
    render(
      <SelectionActions
        selectedText="文本"
        actions={[{ id: "improve", label: "润色" }]}
        moreActions={[{ id: "summarize", label: "提炼要点" }]}
      />,
    );

    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("受控指令输入与 labels 覆盖内部无障碍名称", async () => {
    const user = userEvent.setup();
    const onInstructionChange = vi.fn<(instruction: string) => void>();
    const onSubmit = vi.fn<(instruction: string, selectedText: string) => void>();
    render(
      <SelectionActions
        selectedText="text"
        instruction="shorter"
        onInstructionChange={onInstructionChange}
        onSubmitInstruction={onSubmit}
        onAction={vi.fn<(actionId: string, selectedText: string) => void>()}
        showCopy
        moreActions={[{ id: "summarize", label: "Summarize" }]}
        placeholder="Describe the change"
        labels={{ toolbar: "Selection tools", submit: "Send", copy: "Copy", more: "More" }}
      />,
    );

    expect(screen.getByRole("toolbar", { name: "Selection tools" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "More" })).toBeTruthy();
    const input = screen.getByRole("textbox", { name: "Describe the change" }) as HTMLInputElement;
    expect(input.value).toBe("shorter");

    await user.type(input, "!");
    expect(onInstructionChange).toHaveBeenLastCalledWith("shorter!");
    expect(input.value).toBe("shorter");

    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(onSubmit).toHaveBeenCalledWith("shorter", "text");
    expect(onInstructionChange).toHaveBeenLastCalledWith("");
  });
});

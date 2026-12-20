import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModelPicker, type ModelPickerEffort, type PickerModel } from "../../index.js";

const MODELS: readonly PickerModel[] = [
  {
    id: "opus-5.5",
    name: "Opus 5.5",
    description: "复杂推理",
    speed: 2,
    quality: 5,
    cost: 5,
    latencyMs: 2100,
    pricePerM: 25,
  },
  {
    id: "sonnet-5.5",
    name: "Sonnet 5.5",
    description: "日常主力",
    speed: 4,
    quality: 4,
    cost: 3,
    latencyMs: 900,
    pricePerM: 15,
  },
  {
    id: "haiku-5.5",
    name: "Haiku 5.5",
    description: "轻量极速",
    speed: 5,
    quality: 3,
    cost: 1,
    latencyMs: 400,
    pricePerM: 4,
  },
  {
    id: "auto",
    name: "Auto",
    description: "按消息自动分配",
  },
];

afterEach(cleanup);

describe("ModelPicker", () => {
  it("默认收起态具备完整无障碍属性与 inert，展开后支持悬停预览与点击切换模型", async () => {
    const ref = createRef<HTMLDivElement>();
    const onChange = vi.fn<(id: string) => void>();

    render(<ModelPicker ref={ref} models={MODELS} onChange={onChange} />);

    expect(ref.current?.tagName).toBe("DIV");
    const trigger = screen.getByRole("button", { name: /当前模型：Opus 5\.5/ });
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    const panelId = trigger.getAttribute("aria-controls");
    expect(panelId).toBeTruthy();

    const panel = document.getElementById(panelId!);
    expect(panel?.hasAttribute("inert")).toBe(true);

    // 点击展开
    await userEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(panel?.hasAttribute("inert")).toBe(false);

    // 底部默认展示 Opus 5.5 非思考首字耗时与价格
    const footer = document.querySelector('[data-slot="model-picker-footer-summary"]');
    expect(footer?.textContent).toContain("~2.1s");
    expect(footer?.textContent).toContain("$25");

    // Auto 路由器无评分条，展示按需匹配
    expect(screen.getByText("按需匹配")).toBeTruthy();

    // 悬停 Sonnet 5.5：底部数值更新且其余行淡出
    const sonnetOption = screen.getByRole("option", { name: /Sonnet 5\.5/ });
    const opusOption = screen.getByRole("option", { name: /Opus 5\.5/ });
    fireEvent.pointerEnter(sonnetOption);
    expect(footer?.textContent).toContain("~0.9s");
    expect(footer?.textContent).toContain("$15");
    expect(opusOption.getAttribute("data-dimmed")).toBe("true");
    expect(sonnetOption.getAttribute("data-dimmed")).toBeNull();

    // 悬停 Auto：底部展示描述文本
    const autoOption = screen.getByRole("option", { name: /Auto/ });
    fireEvent.pointerEnter(autoOption);
    expect(footer?.textContent).toContain("按消息自动分配");

    // 点击选中 Sonnet 5.5，关闭菜单并更新触发器
    await userEvent.click(sonnetOption);
    expect(onChange).toHaveBeenCalledWith("sonnet-5.5");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.textContent).toContain("Sonnet 5.5");
  });

  it("深度思考展开推理强度分段并按低/中/高倍率实时换算首字耗时", async () => {
    const onThinkingChange = vi.fn<(on: boolean) => void>();
    const onEffortChange = vi.fn<(effort: ModelPickerEffort) => void>();

    render(
      <ModelPicker
        models={MODELS}
        defaultOpen
        onThinkingChange={onThinkingChange}
        onEffortChange={onEffortChange}
      />,
    );

    const footer = document.querySelector('[data-slot="model-picker-footer-summary"]')!;
    const effortWrap = document.querySelector('[data-slot="model-picker-effort-wrap"]')!;
    expect(effortWrap.getAttribute("data-open")).toBe("false");
    expect(effortWrap.hasAttribute("inert")).toBe(true);
    expect(footer.textContent).toContain("~2.1s");

    const thinkingSwitch = screen.getByRole("switch", { name: "深度思考" });
    await userEvent.click(thinkingSwitch);
    expect(onThinkingChange).toHaveBeenCalledWith(true);
    expect(effortWrap.getAttribute("data-open")).toBe("true");
    expect(effortWrap.hasAttribute("inert")).toBe(false);
    expect(footer.textContent).toContain("~5.3s");
    expect(screen.getByRole("button", { name: /已开启深度思考/ })).toBeTruthy();

    const lowRadio = screen.getByRole("radio", { name: "低" });
    await userEvent.click(lowRadio);
    expect(onEffortChange).toHaveBeenCalledWith("low");
    expect(footer.textContent).toContain("~3.4s");

    lowRadio.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onEffortChange).toHaveBeenLastCalledWith("medium");
    expect(footer.textContent).toContain("~5.3s");

    await userEvent.keyboard("{ArrowRight}");
    expect(onEffortChange).toHaveBeenLastCalledWith("high");
    expect(footer.textContent).toContain("~8.4s");

    await userEvent.click(thinkingSwitch);
    expect(effortWrap.getAttribute("data-open")).toBe("false");
    expect(footer.textContent).toContain("~2.1s");
  });

  it("联网搜索开关可独立切换并触发回调", async () => {
    const onWebSearchChange = vi.fn<(on: boolean) => void>();
    render(<ModelPicker models={MODELS} defaultOpen onWebSearchChange={onWebSearchChange} />);

    const webSwitch = screen.getByRole("switch", { name: "联网搜索" });
    expect(webSwitch.getAttribute("aria-checked")).toBe("false");
    await userEvent.click(webSwitch);
    expect(onWebSearchChange).toHaveBeenCalledWith(true);
    expect(webSwitch.getAttribute("aria-checked")).toBe("true");
  });

  it("支持触发器键盘打开、列表方向键遍历 aria-activedescendant、回车选中与 Esc 归还焦点", async () => {
    const onChange = vi.fn<(id: string) => void>();
    render(<ModelPicker models={MODELS} onChange={onChange} />);

    const trigger = screen.getByRole("button", { name: /当前模型：Opus 5\.5/ });
    trigger.focus();

    await userEvent.keyboard("{ArrowDown}");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    const listbox = screen.getByRole("listbox", { name: "可用模型" });
    expect(document.activeElement).toBe(listbox);

    await userEvent.keyboard("{ArrowDown}");
    const activeAfterDown = listbox.getAttribute("aria-activedescendant");
    expect(activeAfterDown).toBeTruthy();
    expect(document.getElementById(activeAfterDown!)?.textContent).toContain("Sonnet 5.5");

    await userEvent.keyboard("{End}");
    const activeAtEnd = listbox.getAttribute("aria-activedescendant");
    expect(document.getElementById(activeAtEnd!)?.textContent).toContain("Auto");

    // 按 Escape 关闭并把焦点归还触发器
    await userEvent.keyboard("{Escape}");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);

    // 再次打开并按 ArrowDown + Enter 选中 Sonnet 5.5
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith("sonnet-5.5");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("支持 classic 视觉预设、top/end 定位属性与点击外部自动关闭", async () => {
    render(
      <div>
        <button type="button">外部区域</button>
        <ModelPicker models={MODELS} defaultOpen surface="classic" side="top" align="end" />
      </div>,
    );

    const root = document.querySelector('[data-slot="model-picker"]');
    const panel = document.querySelector('[data-slot="model-picker-panel"]');
    expect(root?.getAttribute("data-surface")).toBe("classic");
    expect(panel?.getAttribute("data-side")).toBe("top");
    expect(panel?.getAttribute("data-align")).toBe("end");

    const trigger = screen.getByRole("button", { name: /当前模型：Opus 5\.5/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    fireEvent.pointerDown(screen.getByRole("button", { name: "外部区域" }));
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("支持空模型列表态、表单属性（disabled/required/readOnly/error）以及 labels 与格式化覆盖", async () => {
    const onChange = vi.fn<(id: string) => void>();
    const onThinkingChange = vi.fn<(on: boolean) => void>();

    const { rerender } = render(
      <ModelPicker
        models={[]}
        defaultOpen
        required
        error="请选择一个可用模型"
        labels={{ placeholder: "Select model", empty: "No models configured" }}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Select model" });
    const listbox = screen.getByRole("listbox", { name: "可用模型" });
    expect(listbox.getAttribute("aria-required")).toBe("true");
    expect(listbox.getAttribute("aria-invalid")).toBe("true");
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("请选择一个可用模型");
    expect(trigger.getAttribute("aria-describedby")).toBe(alert.id);
    expect(screen.getByText("No models configured")).toBeTruthy();

    rerender(
      <ModelPicker
        models={MODELS}
        defaultOpen
        readOnly
        onChange={onChange}
        onThinkingChange={onThinkingChange}
        formatLatency={(ms) => `${ms}ms`}
        formatPrice={(price) => `€${price}`}
        labels={{ firstToken: "TTFT", perMillionTokens: "/ 1M tok" }}
      />,
    );

    const footer = document.querySelector('[data-slot="model-picker-footer-summary"]');
    expect(footer?.textContent).toContain("2100ms");
    expect(footer?.textContent).toContain("TTFT");
    expect(footer?.textContent).toContain("€25");
    expect(footer?.textContent).toContain("/ 1M tok");

    await userEvent.click(screen.getByRole("option", { name: /Sonnet 5\.5/ }));
    expect(onChange).not.toHaveBeenCalled();

    const thinkingSwitch = screen.getByRole("switch", { name: "深度思考" });
    expect((thinkingSwitch as HTMLButtonElement).disabled).toBe(true);
    await userEvent.click(thinkingSwitch);
    expect(onThinkingChange).not.toHaveBeenCalled();
  });

  it("disabled 状态下禁止展开且不可交互", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(<ModelPicker models={MODELS} disabled onOpenChange={onOpenChange} />);

    const trigger = screen.getByRole("button", { name: /当前模型：Opus 5\.5/ });
    expect((trigger as HTMLButtonElement).disabled).toBe(true);
    await userEvent.click(trigger);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModelPicker, type PickerGroup, type PickerModel } from "../../index.js";

afterEach(cleanup);

const CLI_GROUPS: readonly PickerGroup[] = [
  { id: "claude-code", label: "Claude Code", meta: "本地终端" },
  { id: "codex", label: "Codex CLI", meta: "云端沙箱" },
];

const CLI_MODELS: readonly PickerModel[] = [
  {
    id: "cc-opus",
    name: "Opus 4.5",
    group: "claude-code",
    badge: "主力",
    speed: 3,
    quality: 5,
    cost: 5,
    latencyMs: 1800,
    pricePerM: 25,
  },
  {
    id: "codex-gpt5",
    name: "GPT-5 Codex",
    group: "codex",
    badge: "沙箱",
    speed: 4,
    quality: 5,
    cost: 3,
    latencyMs: 900,
    pricePerM: 12,
  },
  { id: "auto", name: "Auto", description: "按任务自动调度" },
];

describe("ModelPicker 分组模式", () => {
  it("多 Agent CLI 场景支持顶部 tabs 切换、方向键入列表、触发器展示分组来源与共享路由", async () => {
    const onChange = vi.fn<(id: string) => void>();
    const onActiveGroupChange = vi.fn<(groupId: string) => void>();

    render(
      <ModelPicker
        models={CLI_MODELS}
        groups={CLI_GROUPS}
        defaultOpen
        showGroupInTrigger
        onChange={onChange}
        onActiveGroupChange={onActiveGroupChange}
      />,
    );

    const trigger = screen.getByRole("button", { name: /当前模型：Claude Code · Opus 4\.5/ });
    expect(trigger.textContent).toContain("Claude Code");
    expect(screen.getByText(/本地终端/)).toBeTruthy();
    expect(screen.getByRole("option", { name: /Opus 4\.5/ })).toBeTruthy();
    expect(screen.getByRole("option", { name: /Auto/ })).toBeTruthy();

    const claudeTab = screen.getByRole("tab", { name: "Claude Code" });
    claudeTab.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onActiveGroupChange).toHaveBeenCalledWith("codex");
    expect(screen.getByText(/云端沙箱/)).toBeTruthy();
    expect(screen.getByRole("option", { name: /GPT-5 Codex/ })).toBeTruthy();

    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("listbox", { name: "可用模型" }));

    await userEvent.click(screen.getByRole("option", { name: /GPT-5 Codex/ }));
    expect(onChange).toHaveBeenCalledWith("codex-gpt5");
    expect(trigger.textContent).toContain("Codex CLI");
    expect(trigger.textContent).toContain("GPT-5 Codex");
  });

  it("多供应商 sections 布局同屏渲染分组标题与元信息并支持跨组对比", () => {
    render(
      <ModelPicker models={CLI_MODELS} groups={CLI_GROUPS} groupLayout="sections" defaultOpen />,
    );

    expect(screen.queryByRole("tablist")).toBeNull();
    expect(document.querySelectorAll('[data-slot="model-picker-section-header"]')).toHaveLength(2);
    expect(screen.getByRole("option", { name: /Opus 4\.5/ })).toBeTruthy();
    expect(screen.getByRole("option", { name: /GPT-5 Codex/ })).toBeTruthy();
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RunControls } from "../../index.js";
import { countUnits, formatElapsed, splitAnswerWithSteers } from "./run-controls.helpers.js";

afterEach(cleanup);

describe("RunControls", () => {
  it("正确切分行内纠偏片段并格式化耗时与字词计数", () => {
    const segs = splitAnswerWithSteers("第一天游览老城区并品尝当地小吃。", [
      { at: 8, text: "精简一点" },
    ]);
    expect(segs.map((s) => `${s.kind}:${s.value}`)).toEqual([
      "text:第一天游览老城区",
      "steer:精简一点",
      "text:并品尝当地小吃。",
    ]);
    expect(formatElapsed(66)).toBe("1:06");
    expect(countUnits("hello world test")).toBe(3);
  });

  it("运行中支持停止、输入切换纠偏/排队、权限菜单及对话模式禁用权限", async () => {
    const user = userEvent.setup();
    const onStop = vi.fn<() => void>();
    const onSteer = vi.fn<(text: string) => void>();
    const onQueue = vi.fn<(text: string) => void>();
    const onUnqueue = vi.fn<(id: string) => void>();
    const onPerm = vi.fn<(p: "ask" | "edits" | "full") => void>();

    render(
      <RunControls
        agent={{ id: "planner", name: "行程助手" }}
        prompt="规划三月杭州四日游"
        answer="第一天从西湖苏堤出发。"
        status="running"
        context={0.82}
        queue={[{ id: "q1", text: "补充雨天备选路线" }]}
        onStop={onStop}
        onSteer={onSteer}
        onQueue={onQueue}
        onUnqueue={onUnqueue}
        onPermissionChange={onPerm}
      />,
    );

    expect(screen.getByText("82%")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "停止运行 (Esc)" }));
    expect(onStop).toHaveBeenCalledTimes(1);

    const box = screen.getByRole("textbox", { name: "纠偏或排队消息" });
    await user.type(box, "精简行程");
    await user.click(screen.getByRole("button", { name: "纠偏" }));
    expect(onSteer).toHaveBeenCalledWith("精简行程");

    await user.type(box, "加上餐饮预算");
    await user.click(screen.getByRole("button", { name: "排队" }));
    expect(onQueue).toHaveBeenCalledWith("加上餐饮预算");

    await user.click(screen.getByRole("button", { name: "从队列移除「补充雨天备选路线」" }));
    expect(onUnqueue).toHaveBeenCalledWith("q1");

    await user.click(screen.getByRole("button", { name: /每次确认/ }));
    await user.click(screen.getByRole("menuitemradio", { name: /完全权限/ }));
    expect(onPerm).toHaveBeenCalledWith("full");

    await user.click(screen.getByRole("radio", { name: "对话" }));
    expect((screen.getByRole("button", { name: /完全权限/ }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("停止态与错误态展示操作回调及 role=alert 错误信息", async () => {
    const user = userEvent.setup();
    const onResume = vi.fn<() => void>();
    const onRetry = vi.fn<() => void>();
    const onDismiss = vi.fn<() => void>();

    const { rerender } = render(
      <RunControls
        prompt="规划四日游"
        answer="第一天游览西湖。"
        status="stopped"
        onResume={onResume}
        onRetry={onRetry}
        onDismiss={onDismiss}
      />,
    );

    await user.click(screen.getByRole("button", { name: "继续" }));
    await user.click(screen.getByRole("button", { name: "重试" }));
    await user.click(screen.getByRole("button", { name: "清除" }));
    expect(onResume).toHaveBeenCalledTimes(1);
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);

    rerender(
      <RunControls
        prompt="规划四日游"
        answer="第一天游览西湖。"
        status="error"
        error="上游模型超时"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("上游模型超时");
  });

  it("支持受控输入、disabled、labels 与 formatElapsed 覆盖，未提供回调时不渲染动作按钮", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(val: string) => void>();
    const onSend = vi.fn<(text: string) => void>();

    const { rerender } = render(
      <RunControls
        value="已输入内容"
        onValueChange={onValueChange}
        onSend={onSend}
        labels={{ idleHint: (name) => `Ask ${name ?? "agent"} anything` }}
      />,
    );

    expect(screen.getByText("Ask agent anything")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "发送消息 (Enter)" }));
    expect(onSend).toHaveBeenCalledWith("已输入内容");
    expect(onValueChange).toHaveBeenCalledWith("");

    rerender(
      <RunControls
        status="done"
        prompt="诊断性能"
        answer="索引已补充。"
        took={66}
        disabled
        formatElapsed={(s) => `${s}s`}
        labels={{ doneTook: (e) => `Done in ${e}` }}
      />,
    );

    expect(screen.getByText("Done in 66s")).toBeTruthy();
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "发送消息 (Enter)" })).toBeNull();
    expect(screen.queryByRole("button", { name: "重试" })).toBeNull();
  });
});

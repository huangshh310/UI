/**
 * TypingGuard 的行为规约：纯状态机的扣留/释放规则、hook 的输入监听与闲置计时、
 * TypingGuardOutlet 的扣留渲染行为。
 *
 * 测试接缝：@matt-ui/ui 的公开入口。
 * 状态机以注入的 now 纯函数测试；hook 与 UI 以假时钟驱动。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createTypingGuardState,
  TypingGuardOutlet,
  updateTypingGuard,
  useTypingGuard,
} from "../../index.js";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const IDLE_MS = 1500;

/** 便捷入口：构造「聚焦 + 刚敲过键」的输入中状态 */
const typingState = (now: number) => {
  let state = createTypingGuardState();
  state = updateTypingGuard(state, { type: "focus" });
  state = updateTypingGuard(state, { type: "type", now });
  return state;
};

describe("updateTypingGuard 状态机", () => {
  it("用户聚焦且 1.5s 内敲过键时，新到达的请求被扣住", () => {
    const now = 10_000;
    const state = updateTypingGuard(typingState(now), {
      type: "requests",
      requestIds: ["req-1"],
      now,
    });
    expect([...state.held]).toEqual(["req-1"]);
    expect(state.seen.has("req-1")).toBe(true);
  });

  it("未聚焦时新请求直接放行不扣留", () => {
    let state = createTypingGuardState();
    state = updateTypingGuard(state, { type: "type", now: 1000 });
    state = updateTypingGuard(state, { type: "requests", requestIds: ["req-1"], now: 1000 });
    expect(state.held.size).toBe(0);
    expect(state.seen.has("req-1")).toBe(true);
  });

  it("聚焦但停笔超过 1.5s 后到达的请求不扣留", () => {
    const typedAt = 10_000;
    const state = updateTypingGuard(typingState(typedAt), {
      type: "requests",
      requestIds: ["req-1"],
      now: typedAt + IDLE_MS + 1,
    });
    expect(state.held.size).toBe(0);
  });

  it("已经放行展示过的请求不会因为继续输入而被重新扣住", () => {
    const now = 10_000;
    let state = typingState(now);
    // 第一批请求到达时未聚焦 → 放行
    state = updateTypingGuard(createTypingGuardState(), {
      type: "requests",
      requestIds: ["req-1"],
      now,
    });
    // 用户开始输入，同一批请求再次同步进来
    state = updateTypingGuard(state, { type: "requests", requestIds: ["req-1"], now });
    expect(state.held.size).toBe(0);
  });

  it("idle 事件释放全部被扣请求", () => {
    const now = 10_000;
    let state = updateTypingGuard(typingState(now), {
      type: "requests",
      requestIds: ["req-1"],
      now,
    });
    expect(state.held.size).toBe(1);
    state = updateTypingGuard(state, { type: "idle" });
    expect(state.held.size).toBe(0);
  });

  it("blur 与 send 事件释放扣留，且 blur 同时解除聚焦", () => {
    const now = 10_000;
    const base = updateTypingGuard(typingState(now), {
      type: "requests",
      requestIds: ["req-1"],
      now,
    });

    const afterBlur = updateTypingGuard(base, { type: "blur" });
    expect(afterBlur.held.size).toBe(0);
    expect(afterBlur.focused).toBe(false);

    const afterSend = updateTypingGuard(base, { type: "send" });
    expect(afterSend.held.size).toBe(0);
    expect(afterSend.focused).toBe(true);
  });

  it("请求消失后从扣留集合中清除", () => {
    const now = 10_000;
    let state = updateTypingGuard(typingState(now), {
      type: "requests",
      requestIds: ["req-1", "req-2"],
      now,
    });
    expect(state.held.size).toBe(2);
    state = updateTypingGuard(state, { type: "requests", requestIds: ["req-2"], now });
    expect([...state.held]).toEqual(["req-2"]);
  });

  it("blur 之后敲键不计入输入态（lastTypedAt 重置）", () => {
    const now = 10_000;
    let state = typingState(now);
    state = updateTypingGuard(state, { type: "blur" });
    expect(state.lastTypedAt).toBe(-Infinity);
    expect(state.focused).toBe(false);
  });
});

/** 挂接了 useTypingGuard 的输入框与状态读出 */
const Harness = ({
  requestIds,
  onHeldChange,
}: {
  requestIds: string[];
  onHeldChange?: (heldIds: string[]) => void;
}) => {
  const guard = useTypingGuard({ requestIds, onHeldChange });
  return (
    <div>
      <input data-testid="composer" aria-label="输入框" {...guard.bind} />
      <output data-testid="held-count">{guard.heldIds.length}</output>
      <output data-testid="typing-active">{String(guard.isTypingActive)}</output>
      <button type="button" data-testid="send" onClick={guard.notifySend}>
        发送
      </button>
    </div>
  );
};

const heldCount = () => Number(screen.getByTestId("held-count").textContent);

/** 模拟一次「聚焦 + 敲键」 */
const focusAndType = () => {
  const composer = screen.getByTestId("composer");
  fireEvent.focus(composer);
  fireEvent.input(composer, { target: { value: "你好" } });
  return composer;
};

describe("useTypingGuard", () => {
  it("聚焦输入时到达的请求被扣住，停笔 1.5s 后自动释放", () => {
    const { rerender } = render(<Harness requestIds={[]} />);

    focusAndType();

    // 输入中请求到达 → 被扣
    rerender(<Harness requestIds={["req-1"]} />);
    expect(heldCount()).toBe(1);

    // 停笔 1.5s 后自动释放
    act(() => vi.advanceTimersByTime(IDLE_MS + 100));
    expect(heldCount()).toBe(0);
  });

  it("持续输入会重置闲置计时：中途敲键后重新计 1.5s", () => {
    const { rerender } = render(<Harness requestIds={[]} />);
    const composer = focusAndType();

    rerender(<Harness requestIds={["req-1"]} />);
    expect(heldCount()).toBe(1);

    // 1.2s 后又敲键 → 重新计闲置
    act(() => vi.advanceTimersByTime(1200));
    fireEvent.input(composer, { target: { value: "你好a" } });
    act(() => vi.advanceTimersByTime(1200));
    expect(heldCount()).toBe(1);

    act(() => vi.advanceTimersByTime(500));
    expect(heldCount()).toBe(0);
  });

  it("失焦立即释放被扣请求", () => {
    const { rerender } = render(<Harness requestIds={[]} />);
    const composer = focusAndType();

    rerender(<Harness requestIds={["req-1"]} />);
    expect(heldCount()).toBe(1);

    fireEvent.blur(composer);
    expect(heldCount()).toBe(0);
  });

  it("notifySend 发送后释放被扣请求", () => {
    const { rerender } = render(<Harness requestIds={[]} />);
    focusAndType();

    rerender(<Harness requestIds={["req-1"]} />);
    expect(heldCount()).toBe(1);

    fireEvent.click(screen.getByTestId("send"));
    expect(heldCount()).toBe(0);
  });

  it("输入态指示：敲键后 1.5s 内为真，超时为假", () => {
    render(<Harness requestIds={[]} />);

    expect(screen.getByTestId("typing-active").textContent).toBe("false");
    focusAndType();
    expect(screen.getByTestId("typing-active").textContent).toBe("true");
    act(() => vi.advanceTimersByTime(IDLE_MS + 100));
    expect(screen.getByTestId("typing-active").textContent).toBe("false");
  });

  it("扣留集合变化时通过 onHeldChange 回调最新列表", () => {
    const onHeldChange = vi.fn<(ids: string[]) => void>();
    const { rerender } = render(<Harness requestIds={[]} onHeldChange={onHeldChange} />);
    focusAndType();

    rerender(<Harness requestIds={["req-1"]} onHeldChange={onHeldChange} />);
    expect(onHeldChange).toHaveBeenLastCalledWith(["req-1"]);

    act(() => vi.advanceTimersByTime(IDLE_MS + 100));
    expect(onHeldChange).toHaveBeenLastCalledWith([]);
  });
});

describe("TypingGuardOutlet", () => {
  it("没有被扣请求时直接渲染 children", () => {
    render(
      <TypingGuardOutlet heldIds={[]}>
        <div>审批面板</div>
      </TypingGuardOutlet>,
    );
    expect(screen.getByText("审批面板")).toBeTruthy();
    expect(screen.queryByTestId("typing-guard-hint")).toBeNull();
  });

  it("有被扣请求时收起 children 并渲染扣留提示", () => {
    render(
      <TypingGuardOutlet heldIds={["req-1"]}>
        <div>审批面板</div>
      </TypingGuardOutlet>,
    );
    expect(screen.queryByText("审批面板")).toBeNull();
    expect(screen.getByTestId("typing-guard-hint")).toBeTruthy();
  });

  it("扣留提示包含被扣数量且可通过 heldHint 定制", () => {
    render(
      <TypingGuardOutlet heldIds={["req-1", "req-2"]} heldHint={(n) => `有 ${n} 条待处理`}>
        <div>审批面板</div>
      </TypingGuardOutlet>,
    );
    expect(screen.getByTestId("typing-guard-hint").textContent).toBe("有 2 条待处理");
  });

  it("支持通过 labels.heldHint 覆盖文案，并透传 className / style 与原生属性", () => {
    render(
      <TypingGuardOutlet
        heldIds={["req-1", "req-2", "req-3"]}
        labels={{ heldHint: (count) => `已暂存 ${count} 条审批` }}
        className="custom-outlet"
        style={{ paddingInline: "8px" }}
        aria-live="polite"
      >
        <div>审批面板</div>
      </TypingGuardOutlet>,
    );
    const hint = screen.getByTestId("typing-guard-hint");
    expect(hint.textContent).toBe("已暂存 3 条审批");
    expect(hint.getAttribute("data-held-count")).toBe("3");
    expect(hint.getAttribute("aria-live")).toBe("polite");
    expect(hint.className).toContain("custom-outlet");
    expect(hint.style.paddingInline).toBe("8px");
    expect(hint.hasAttribute("labels")).toBe(false);
    expect(hint.hasAttribute("heldIds")).toBe(false);
  });
});

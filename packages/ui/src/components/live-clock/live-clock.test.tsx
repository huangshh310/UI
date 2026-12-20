import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { formatLiveDuration, LiveClock } from "../../index.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("LiveClock", () => {
  it("按起始时间戳渲染紧凑时长并每秒递增", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    const startedAt = 1_000_000 - 83_000;
    const { container } = render(<LiveClock startedAt={startedAt} />);

    expect(container.textContent).toBe("1m 23s");

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(container.textContent).toBe("1m 24s");
  });

  it("提供 endedAt 时渲染静态时长、不随时钟递增", () => {
    vi.useFakeTimers();
    vi.setSystemTime(2_000_000);
    const startedAt = 2_000_000 - 90_000;
    const { container } = render(<LiveClock startedAt={startedAt} endedAt={startedAt + 65_000} />);

    expect(container.textContent).toBe("1m 05s");
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(container.textContent).toBe("1m 05s");
  });

  it("缺少 startedAt 时不渲染", () => {
    const { container } = render(<LiveClock />);
    expect(container.textContent).toBe("");
  });

  it("自定义格式化并把原生属性透传到根节点", () => {
    const { container } = render(
      <LiveClock
        startedAt={0}
        endedAt={65_000}
        format={(ms) => `${ms / 1000} 秒`}
        className="text-xs"
        style={{ color: "red" }}
        aria-live="off"
      />,
    );
    const root = container.querySelector<HTMLElement>('[data-slot="live-clock"]');
    expect(root?.textContent).toBe("65 秒");
    expect(root?.className).toContain("text-xs");
    expect(root?.style.color).toBe("red");
    expect(root?.getAttribute("aria-live")).toBe("off");
  });

  it("formatLiveDuration 不满一小时用分秒、更长用时分", () => {
    expect(formatLiveDuration(83_000)).toBe("1m 23s");
    expect(formatLiveDuration(500)).toBe("0m 00s");
    expect(formatLiveDuration(3_725_000)).toBe("1h 02m");
  });
});

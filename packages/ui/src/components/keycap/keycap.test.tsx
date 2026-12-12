/**
 * Keycap 的行为规约。
 *
 * 注意：主入口 packages/ui/src/index.ts 属共享文件，由集成方统一登记；
 * 本测试从组件目录出口（即 @matt-ui/ui/keycap 子路径的公开入口）引入。
 * 只覆盖组件自己做出的行为决定；视觉细节与真实按压动效由展示站端到端测试覆盖。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Keycap } from "../../index.js";

afterEach(cleanup);

/** 帽面元素（承载按压位移与回弹动效的那一层） */
const face = (container: HTMLElement) => container.querySelector('[data-slot="keycap-face"]');

describe("Keycap 结构", () => {
  it("默认渲染纯展示 span，透传按键内容", () => {
    const { container } = render(<Keycap>⌘</Keycap>);

    const root = container.querySelector('[data-slot="keycap"]');
    expect(root?.tagName).toBe("SPAN");
    expect(root?.textContent).toBe("⌘");
    // 裙边层与帽面层分层存在：裙边是 3D 凸起的关键
    expect(container.querySelector('[data-slot="keycap-skirt"]')).not.toBeNull();
    expect(face(container)).not.toBeNull();
  });

  it("非交互态不进入 tab 序列、不可点击", () => {
    const { container } = render(<Keycap>K</Keycap>);
    const root = container.querySelector('[data-slot="keycap"]');
    expect(root?.tagName).not.toBe("BUTTON");
    expect(root?.getAttribute("tabindex")).toBeNull();
  });
});

describe("Keycap 按压态", () => {
  it("pressed 时帽面压下 3px，快进慢回：快进把时长/缓动变量覆写为瞬时缓入", () => {
    const { container } = render(<Keycap pressed>K</Keycap>);

    const el = face(container);
    expect(el?.className).toContain("translate-y-[3px]");
    // 快进：按压时把 --keycap-press-* 变量覆写为瞬时缓入（单一 transition 声明靠变量换节奏）
    expect(el?.className).toContain("[--keycap-press-duration:var(--ui-duration-instant)]");
    expect(el?.className).toContain("[--keycap-press-ease:ease-in]");
  });

  it("未按压时帽面用慢速过冲缓动回弹", () => {
    const { container } = render(<Keycap>K</Keycap>);

    const el = face(container);
    expect(el?.className).not.toContain("translate-y-[3px]");
    expect(el?.className).toContain("[--keycap-press-duration:var(--ui-duration-slow)]");
    expect(el?.className).toContain("[--keycap-press-ease:cubic-bezier(0.34,1.56,0.64,1)]");
    // 单一 transition 声明消费变量，快进/慢回不存在类名优先级竞争
    expect(el?.className).toContain("duration-(--keycap-press-duration)");
  });

  it("reduced-motion 降级：按压位移直接切换、无回弹动画", () => {
    const { container } = render(<Keycap>K</Keycap>);

    const el = face(container);
    expect(el?.className).toContain("motion-reduce:transition-none");
    expect(el?.className).toContain("motion-reduce:duration-0");
  });
});

describe("Keycap 交互模式", () => {
  it("interactive 渲染语义 button（type=button）", () => {
    const onClick = vi.fn<() => void>();
    const { container } = render(
      <Keycap interactive onClick={onClick}>
        ⏎
      </Keycap>,
    );

    const button = screen.getByRole("button");
    expect(button.tagName).toBe("BUTTON");
    expect(button.getAttribute("type")).toBe("button");
    expect(container.querySelector('[data-slot="keycap"]')).toBe(button);
  });

  it("interactive 下 active 按压自动压下帽面（group-active）", () => {
    const { container } = render(<Keycap interactive>⏎</Keycap>);

    const el = face(container);
    expect(el?.className).toContain("group-active/keycap:translate-y-[3px]");
  });

  it("interactive 触发点击回调", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn<() => void>();
    render(
      <Keycap interactive onClick={onClick}>
        ⏎
      </Keycap>,
    );

    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("interactive 键盘可聚焦并有焦点环", () => {
    render(<Keycap interactive>⏎</Keycap>);

    const button = screen.getByRole("button");
    expect(button.className).toContain("focus-visible");
  });
});

describe("Keycap 尺寸与状态", () => {
  it("pending 渲染半透明待激活态", () => {
    const { container } = render(<Keycap pending>K</Keycap>);

    const root = container.querySelector('[data-slot="keycap"]');
    expect(root?.className).toContain("opacity-45");
  });

  it("尺寸阶梯影响帽面高度（sm/md/lg）", () => {
    const heights = { sm: "h-8", md: "h-12", lg: "h-16" } as const;
    for (const [size, klass] of Object.entries(heights)) {
      const { container, unmount } = render(<Keycap size={size as keyof typeof heights}>K</Keycap>);
      expect(face(container)?.className).toContain(klass);
      expect(face(container)?.className).toContain("min-w-");
      unmount();
    }
  });

  it("透传 className 到根元素", () => {
    const { container } = render(<Keycap className="mx-2">K</Keycap>);
    expect(container.querySelector('[data-slot="keycap"]')?.className).toContain("mx-2");
  });
});

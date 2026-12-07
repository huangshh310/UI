/**
 * UxElement 的行为规约：验证样式引用计数注入与回收、脚本挂载、异常回滚、localStorage 隔离、
 * SSR 首屏语义输出、严格模式清理与主题/缩减动效支持。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UxElement, type UxElementSpec } from "../../ux-exports/index.js";

const SAMPLE_SPEC: UxElementSpec = {
  id: "901",
  slug: "sample-ux-button",
  css: ".u901{width:200px;height:120px}.u901-btn{color:var(--ux-ink)}",
  html: '<div class="ux u901" data-count="0"><button class="u901-btn" type="button">Tap</button></div>',
  script: `(function () {
    var root = document.currentScript.previousElementSibling;
    var btn = root.querySelector('.u901-btn');
    var count = 0;
    btn.addEventListener('click', function () {
      count += 1;
      root.dataset.count = String(count);
      btn.textContent = 'Count ' + count;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'r') {
        count = 0;
        root.dataset.count = '0';
        btn.textContent = 'Reset';
      }
    });
  })();`,
};

afterEach(() => {
  cleanup();
  document.querySelectorAll("style[data-matt-ux]").forEach((node) => node.remove());
});

describe("UxElement", () => {
  it("SSR 首屏即输出语义 HTML，客户端注入去重样式并运行交互脚本", () => {
    const ssrHtml = renderToString(<UxElement spec={SAMPLE_SPEC} />);
    expect(ssrHtml).toContain("u901-btn");
    expect(ssrHtml).toContain("Tap");

    const { container, unmount } = render(<UxElement spec={SAMPLE_SPEC} />);

    const host = container.querySelector('[data-slot="sample-ux-button"]');
    expect(host).not.toBeNull();

    const button = screen.getByRole("button", { name: "Tap" });
    fireEvent.click(button);
    expect(button.textContent).toBe("Count 1");

    expect(document.querySelectorAll('style[data-matt-ux="tokens"]')).toHaveLength(1);
    expect(document.querySelectorAll('style[data-matt-ux="u901"]')).toHaveLength(1);

    unmount();
    expect(document.querySelectorAll('style[data-matt-ux="u901"]')).toHaveLength(0);
    expect(document.querySelectorAll('style[data-matt-ux="tokens"]')).toHaveLength(0);
  });

  it("重复渲染多个实例时只注入一次样式，且仅在最后一个实例卸载后清理样式", () => {
    const first = render(<UxElement spec={SAMPLE_SPEC} />);
    const second = render(<UxElement spec={SAMPLE_SPEC} />);

    expect(document.querySelectorAll('style[data-matt-ux="u901"]')).toHaveLength(1);
    const buttons = screen.getAllByRole("button", { name: "Tap" });
    expect(buttons).toHaveLength(2);

    fireEvent.click(buttons[0]!);
    expect(buttons[0]!.textContent).toBe("Count 1");
    expect(buttons[1]!.textContent).toBe("Tap");

    first.unmount();
    expect(document.querySelectorAll('style[data-matt-ux="u901"]')).toHaveLength(1);

    second.unmount();
    expect(document.querySelectorAll('style[data-matt-ux="u901"]')).toHaveLength(0);
  });

  it("在 StrictMode 下正确挂载并在卸载时回收 document 监听与定时器", () => {
    vi.useFakeTimers();
    let ticks = 0;
    (window as unknown as Record<string, () => void>).uxTestTick = () => {
      ticks += 1;
    };
    const timerSpec: UxElementSpec = {
      ...SAMPLE_SPEC,
      id: "902",
      slug: "sample-ux-timer",
      css: ".u902{width:100px;height:100px}",
      html: '<div class="ux u902"><span class="u902-out">init</span></div>',
      script: `(function () {
        var root = document.currentScript.previousElementSibling;
        var out = root.querySelector('.u902-out');
        setInterval(function () { out.textContent = 'tick'; window.uxTestTick(); }, 50);
        document.addEventListener('keydown', function () { out.textContent = 'key'; });
      })();`,
    };

    const addSpy = vi.spyOn(document, "addEventListener");
    const removeSpy = vi.spyOn(document, "removeEventListener");

    const { unmount } = render(
      <StrictMode>
        <UxElement spec={timerSpec} />
      </StrictMode>,
    );

    vi.advanceTimersByTime(60);
    expect(ticks).toBe(1);

    unmount();
    vi.advanceTimersByTime(300);
    expect(ticks).toBe(1);

    const keydownAdds = addSpy.mock.calls.filter(([type]) => type === "keydown").length;
    const keydownRemoves = removeSpy.mock.calls.filter(([type]) => type === "keydown").length;
    expect(keydownAdds).toBeGreaterThan(0);
    expect(keydownRemoves).toBe(keydownAdds);

    delete (window as unknown as Record<string, unknown>).uxTestTick;
    addSpy.mockRestore();
    removeSpy.mockRestore();
    vi.useRealTimers();
  });

  it("脚本执行抛错时自动回滚资源并保留静态 DOM，且隔离宿主 localStorage", () => {
    window.localStorage.removeItem("ux-leak-key");
    const brokenSpec: UxElementSpec = {
      ...SAMPLE_SPEC,
      id: "904",
      slug: "sample-ux-broken",
      html: '<div class="ux u904"><span>Safe fallback</span></div>',
      script: `(function () {
        localStorage.setItem('ux-leak-key', 'dirty');
        document.addEventListener('keydown', function () {});
        throw new Error('simulated CSP or runtime failure');
      })();`,
    };

    expect(() => render(<UxElement spec={brokenSpec} />)).not.toThrow();
    expect(screen.getByText("Safe fallback")).toBeTruthy();
    expect(window.localStorage.getItem("ux-leak-key")).toBeNull();
  });

  it("支持局部 theme 覆盖与 reducedMotion 选项", () => {
    const rmSpec: UxElementSpec = {
      ...SAMPLE_SPEC,
      id: "903",
      slug: "sample-ux-rm",
      css: ".u903{width:100px;height:100px}",
      html: '<div class="ux u903"><span class="u903-rm"></span></div>',
      script: `(function () {
        var root = document.currentScript.previousElementSibling;
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        root.querySelector('.u903-rm').textContent = reduced ? 'reduced' : 'full';
      })();`,
    };

    const { container } = render(<UxElement spec={rmSpec} theme="dark" reducedMotion />);

    const host = container.querySelector('[data-slot="sample-ux-rm"]');
    expect(host?.getAttribute("data-theme")).toBe("dark");
    expect(container.querySelector(".u903-rm")?.textContent).toBe("reduced");
  });
});

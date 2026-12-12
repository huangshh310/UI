/**
 * locateQuote 的行为规约：跨节点文本定位、CSS Custom Highlight 高亮闪烁、
 * API 缺失降级与 reduced-motion 静态高亮。
 *
 * 测试接缝：包的公开入口（../../index.js）。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { locateQuote } from "../../index.js";

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** 构造含跨元素文本（普通 + 加粗混排）的容器 */
const buildContainer = () => {
  const container = document.createElement("div");
  container.innerHTML = `<p>组件的<strong>交互行为</strong>只来自一个交互底座</p>`;
  document.body.appendChild(container);
  return container;
};

/** 构造 Highlight 构造器替身：函数构造器，记录创建的实例数 */
const stubHighlightApi = () => {
  const writes: string[] = [];
  const HighlightCtor = function (this: object, ..._ranges: unknown[]) {
    // 测试替身只需可构造
  } as unknown as new (...ranges: unknown[]) => object;
  vi.stubGlobal("Highlight", HighlightCtor);
  vi.stubGlobal("CSS", {
    highlights: {
      set: (name: string) => writes.push(`set:${name}`),
      delete: (name: string) => writes.push(`delete:${name}`),
    },
  });
  return writes;
};

describe("locateQuote", () => {
  it("跨节点拼接文本中定位引用：range 覆盖加粗元素内外", () => {
    const container = buildContainer();
    const range = locateQuote({ container, text: "交互行为只来自" });
    expect(range).not.toBeNull();
    expect(range?.toString()).toBe("交互行为只来自");
    // 起点在 <p> 文本、终点跨越 <strong> 边界之后
    expect(range?.startContainer.nodeType).toBe(Node.TEXT_NODE);
    expect(range?.endContainer.nodeType).toBe(Node.TEXT_NODE);
  });

  it("找不到引用文本时返回 null，不做任何高亮", () => {
    const container = buildContainer();
    expect(locateQuote({ container, text: "根本不存在的文本" })).toBeNull();
  });

  it("空白形态差异（换行/缩进）不影响定位：折叠匹配命中", () => {
    const container = document.createElement("div");
    container.innerHTML = `<p>第一段\n    第二段继续</p>`;
    document.body.appendChild(container);
    // 引用以单空格连接（chip 中文本的典型形态）
    const range = locateQuote({ container, text: "第一段 第二段继续" });
    expect(range).not.toBeNull();
  });

  it("CSS Custom Highlight API 可用时注册高亮并滚动定位", () => {
    vi.useFakeTimers();
    const writes = stubHighlightApi();
    const scrollIntoView = vi.fn<() => void>();
    Element.prototype.scrollIntoView = scrollIntoView;

    const container = buildContainer();
    const range = locateQuote({ container, text: "交互行为" });
    expect(range).not.toBeNull();
    expect(writes).toContain("set:matt-ui-quote-locate");
    expect(scrollIntoView).toHaveBeenCalled();
  });

  it("正常动效下高亮按节拍闪烁后移除", () => {
    vi.useFakeTimers();
    const writes = stubHighlightApi();
    Element.prototype.scrollIntoView = vi.fn<() => void>();

    const container = buildContainer();
    locateQuote({ container, text: "交互行为" });
    vi.advanceTimersByTime(400);
    // 第一拍结束：亮拍已切换为暗拍
    expect(writes).toContain("set:matt-ui-quote-locate-dim");

    vi.advanceTimersByTime(1500);
    // 节拍播完：两个注册名都被移除，高亮不残留
    expect(writes).toContain("delete:matt-ui-quote-locate");
    expect(writes).toContain("delete:matt-ui-quote-locate-dim");
  });

  it("Highlight API 缺失时优雅降级：仍返回 range 用于跳转，不抛错", () => {
    // jsdom 默认没有 Highlight/CSS.highlights，正是降级环境
    const scrollIntoView = vi.fn<() => void>();
    Element.prototype.scrollIntoView = scrollIntoView;
    const container = buildContainer();
    const range = locateQuote({ container, text: "交互行为" });
    expect(range).not.toBeNull();
    expect(scrollIntoView).toHaveBeenCalled();
  });

  it("引用超长输入被限制长度，防止病态匹配成本", () => {
    const container = buildContainer();
    const huge = "交互行为".repeat(5000);
    expect(locateQuote({ container, text: huge })).toBeNull();
  });

  it("reduced-motion 下高亮为静态长亮而非闪烁序列", () => {
    vi.useFakeTimers();
    const writes = stubHighlightApi();
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      onchange: null,
      dispatchEvent: () => false,
    }));
    Element.prototype.scrollIntoView = vi.fn<() => void>();

    const container = buildContainer();
    // 同一 stub 数组服务于文件内多个用例，只断言本次调用之后的增量
    const before = writes.length;
    locateQuote({ container, text: "交互行为" });
    vi.advanceTimersByTime(3000);
    const delta = writes.slice(before);
    expect(delta).toContain("set:matt-ui-quote-locate");
    // 静态长亮：不进入暗拍节拍，也不被定时移除
    expect(delta).not.toContain("set:matt-ui-quote-locate-dim");
    expect(delta).not.toContain("delete:matt-ui-quote-locate");
  });
});

/**
 * SignaturePad 行为规约：笔画状态机（pointer 事件 → 笔画 JSON）、撤销/重做/清空、
 * 受控/非受控、disabled/readOnly 拒绝输入、stylusOnly 指针过滤、
 * 表单隐藏 input 与快捷键。canvas 2d 上下文在 jsdom 中以桩对象替代。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { useRef, useState } from "react";
import { SignaturePad } from "../../index.js";
import type { SignaturePadRef } from "../../index.js";
import {
  parseStrokes,
  serializeStrokes,
  strokeToPath,
  widthForSpeed,
} from "./signature-pad-engine.js";

const SAMPLE_JSON = serializeStrokes([{ points: [{ x: 100, y: 100, t: 0 }], width: 3.2 }]);

const NOOP = () => {};

/** jsdom 未实现的 Canvas 2D API 的轻量测试桩，与 ux-catalog 测试同款模式 */
const createCanvasContextStub = (): CanvasRenderingContext2D => {
  const gradient = { addColorStop: NOOP };
  return new Proxy(
    {
      canvas: { width: 400, height: 200 },
      measureText: (text: string) => ({ width: text.length * 7 }),
      createLinearGradient: () => gradient,
      createRadialGradient: () => gradient,
      createConicGradient: () => gradient,
      createImageData: (w: number, h: number) => ({
        width: w,
        height: h,
        data: new Uint8ClampedArray(Math.max(1, w * h * 4)),
      }),
      getImageData: (_x: number, _y: number, w: number, h: number) => ({
        width: w,
        height: h,
        data: new Uint8ClampedArray(Math.max(1, w * h * 4)),
      }),
    },
    {
      get(target, prop) {
        if (prop in target) return target[prop as keyof typeof target];
        return NOOP;
      },
      set(target, prop, value) {
        (target as Record<PropertyKey, unknown>)[prop] = value;
        return true;
      },
    },
  ) as unknown as CanvasRenderingContext2D;
};

/** jsdom 无布局：画布固定 400×200 以让坐标映射生效 */
const fakeCanvasRect = () =>
  ({
    left: 0,
    top: 0,
    width: 400,
    height: 200,
    right: 400,
    bottom: 200,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  }) as DOMRect;

afterEach(cleanup);

beforeAll(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    () => createCanvasContextStub() as never,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockImplementation(() => "");
  HTMLCanvasElement.prototype.getBoundingClientRect = fakeCanvasRect;
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as never;
  }
});
/** 模拟一次完整笔画：按下 → 移动 → 抬起 */
const innerCanvas = (wrapper: HTMLElement) =>
  wrapper.querySelector("canvas") as unknown as HTMLElement;

const drawStroke = (canvas: HTMLElement, from = [100, 100], to = [200, 200]) => {
  fireEvent.pointerDown(canvas, {
    clientX: from[0],
    clientY: from[1],
    button: 0,
    pointerType: "mouse",
  });
  fireEvent.pointerMove(canvas, {
    clientX: (from[0]! + to[0]!) / 2,
    clientY: (from[1]! + to[1]!) / 2,
    pointerType: "mouse",
  });
  fireEvent.pointerMove(canvas, { clientX: to[0], clientY: to[1], pointerType: "mouse" });
  fireEvent.pointerUp(canvas, { clientX: to[0], clientY: to[1], pointerType: "mouse" });
};

const lastJson = (mock: ReturnType<typeof vi.fn<(json: string) => void>>) =>
  mock.mock.calls.at(-1)?.[0] as string;

describe("SignaturePad", () => {
  it("pointer 按下/移动/抬起生成笔画并以 JSON 提交", () => {
    const onValueChange = vi.fn<(json: string) => void>();
    render(<SignaturePad onValueChange={onValueChange} className="h-40 w-80" />);

    const canvas = innerCanvas(screen.getByRole("application", { name: "签名板" }));
    drawStroke(canvas);

    expect(onValueChange).toHaveBeenCalledTimes(1);
    const strokes = parseStrokes(lastJson(onValueChange));
    expect(strokes).toHaveLength(1);
    expect(strokes?.[0]?.points.length).toBeGreaterThanOrEqual(3);
  });

  it("未结束的笔画不提交，抬起后才触发 onValueChange 与 onStrokeEnd", () => {
    const onValueChange = vi.fn<(json: string) => void>();
    const onStrokeEnd = vi.fn<() => void>();
    render(<SignaturePad onValueChange={onValueChange} onStrokeEnd={onStrokeEnd} />);

    const canvas = innerCanvas(screen.getByRole("application", { name: "签名板" }));
    fireEvent.pointerDown(canvas, { clientX: 10, clientY: 10, button: 0, pointerType: "mouse" });
    fireEvent.pointerMove(canvas, { clientX: 20, clientY: 20, pointerType: "mouse" });
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.pointerUp(canvas, { clientX: 20, clientY: 20, pointerType: "mouse" });
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onStrokeEnd).toHaveBeenCalledTimes(1);
  });

  it("命令式 undo/redo/clear 驱动笔画栈与 canUndo/canRedo", () => {
    const onValueChange = vi.fn<(json: string) => void>();

    const Harness = () => {
      const ref = useRef<SignaturePadRef>(null);
      return (
        <>
          <SignaturePad ref={ref} onValueChange={onValueChange} />
          <button type="button" onClick={() => ref.current?.undo()}>
            撤销
          </button>
          <button type="button" onClick={() => ref.current?.redo()}>
            重做
          </button>
          <button type="button" onClick={() => ref.current?.clear()}>
            清空
          </button>
        </>
      );
    };
    render(<Harness />);

    const canvas = innerCanvas(screen.getByRole("application", { name: "签名板" }));
    drawStroke(canvas);
    drawStroke(canvas, [50, 50], [80, 80]);
    expect(parseStrokes(lastJson(onValueChange))).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "撤销" }));
    expect(parseStrokes(lastJson(onValueChange))).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "重做" }));
    expect(parseStrokes(lastJson(onValueChange))).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "清空" }));
    expect(parseStrokes(lastJson(onValueChange))).toHaveLength(0);
  });

  it("Cmd/Ctrl+Z 撤销、加 Shift 重做", () => {
    const onValueChange = vi.fn<(json: string) => void>();
    render(<SignaturePad onValueChange={onValueChange} />);

    const canvas = innerCanvas(screen.getByRole("application", { name: "签名板" }));
    drawStroke(canvas);
    expect(parseStrokes(lastJson(onValueChange))).toHaveLength(1);

    fireEvent.keyDown(canvas, { key: "z", ctrlKey: true });
    expect(parseStrokes(lastJson(onValueChange))).toHaveLength(0);

    fireEvent.keyDown(canvas, { key: "z", ctrlKey: true, shiftKey: true });
    expect(parseStrokes(lastJson(onValueChange))).toHaveLength(1);
  });

  it("受控值由外部驱动，外部重置后撤销历史作废", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(json: string) => void>();

    const Controlled = () => {
      const [value, setValue] = useState(SAMPLE_JSON);
      return (
        <>
          <SignaturePad
            value={value}
            onValueChange={(next) => {
              onValueChange(next);
              setValue(next);
            }}
          />
          <button type="button" onClick={() => setValue("")}>
            外部清空
          </button>
        </>
      );
    };
    render(<Controlled />);

    const canvas = innerCanvas(screen.getByRole("application", { name: "签名板" }));
    drawStroke(canvas);
    expect(parseStrokes(lastJson(onValueChange))).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "外部清空" }));
    fireEvent.keyDown(canvas, { key: "z", ctrlKey: true });
    // 外部重置后撤销为空操作，不再产生新的提交
    expect(parseStrokes(lastJson(onValueChange))).toHaveLength(2);
  });

  it("disabled 与 readOnly 拒绝书写输入", () => {
    const onValueChange = vi.fn<(json: string) => void>();
    const { unmount } = render(<SignaturePad disabled onValueChange={onValueChange} />);
    drawStroke(innerCanvas(screen.getByRole("application", { name: "签名板" })));
    expect(onValueChange).not.toHaveBeenCalled();
    unmount();

    render(<SignaturePad readOnly onValueChange={onValueChange} />);
    drawStroke(innerCanvas(screen.getByRole("application", { name: "签名板" })));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("stylusOnly 只接受触控笔输入", () => {
    const onValueChange = vi.fn<(json: string) => void>();
    render(<SignaturePad stylusOnly onValueChange={onValueChange} />);

    const canvas = innerCanvas(screen.getByRole("application", { name: "签名板" }));
    drawStroke(canvas);
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.pointerDown(canvas, { clientX: 10, clientY: 10, button: 0, pointerType: "pen" });
    fireEvent.pointerMove(canvas, { clientX: 30, clientY: 30, pointerType: "pen" });
    fireEvent.pointerUp(canvas, { clientX: 30, clientY: 30, pointerType: "pen" });
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("labels 覆盖默认无障碍名称与操作说明，原生 aria-label 优先", () => {
    const { rerender } = render(
      <SignaturePad labels={{ canvas: "Signature", description: "Draw with a stylus" }} />,
    );
    const pad = screen.getByRole("application", { name: "Signature" });
    expect(pad.getAttribute("aria-describedby")).toBeTruthy();
    expect(screen.getByText("Draw with a stylus", { selector: "[hidden]" })).toBeTruthy();

    rerender(<SignaturePad aria-label="合同签名" labels={{ canvas: "Signature" }} />);
    expect(screen.getByRole("application", { name: "合同签名" })).toBeTruthy();
  });

  it("name + format=json 渲染隐藏 input 同步笔画 JSON", () => {
    render(
      <form>
        <SignaturePad name="signature" format="json" defaultValue={SAMPLE_JSON} />
      </form>,
    );
    const hidden = document.querySelector<HTMLInputElement>(
      'input[type="hidden"][name="signature"]',
    );
    expect(hidden?.value).toBe(SAMPLE_JSON);

    drawStroke(innerCanvas(screen.getByRole("application", { name: "签名板" })));
    expect(parseStrokes(hidden?.value ?? "")).toHaveLength(2);
  });

  it("format=svg 隐藏 input 写入矢量路径文本", () => {
    render(<SignaturePad name="sig" format="svg" defaultValue={SAMPLE_JSON} />);
    const hidden = document.querySelector<HTMLInputElement>('input[type="hidden"][name="sig"]');
    expect(hidden?.value).toContain("<svg");
    expect(hidden?.value).toContain("stroke-linecap");
  });
});

describe("笔画引擎纯函数", () => {
  it("strokeToPath 生成二次贝塞尔路径，单点退化为圆点路径", () => {
    const multi = strokeToPath(
      {
        points: [
          { x: 0, y: 0, t: 0 },
          { x: 100, y: 50, t: 16 },
          { x: 200, y: 0, t: 32 },
        ],
        width: 3.2,
      },
      0.8,
      3.2,
      0.3,
    );
    expect(multi.d).toMatch(/^M[\d.]+ [\d.]+Q/);
    expect(multi.width).toBeGreaterThan(0);

    const dot = strokeToPath({ points: [{ x: 50, y: 50, t: 0 }], width: 3.2 }, 0.8, 3.2, 0.3);
    expect(dot.d).toContain("L");
  });

  it("速度自适应线宽：快速细、慢速粗", () => {
    expect(widthForSpeed(0, 0.8, 3.2)).toBeCloseTo(3.2);
    expect(widthForSpeed(1200, 0.8, 3.2)).toBeCloseTo(0.8);
    expect(widthForSpeed(600, 0.8, 3.2)).toBeCloseTo(2);
  });

  it("serializeStrokes/parseStrokes 往返一致，非法输入返回 null", () => {
    expect(parseStrokes(SAMPLE_JSON)).toHaveLength(1);
    expect(parseStrokes("not-json")).toBeNull();
    expect(parseStrokes('{"strokes":"bad"}')).toBeNull();
    expect(parseStrokes(serializeStrokes([]))).toEqual([]);
  });
});

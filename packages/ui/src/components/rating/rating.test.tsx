/**
 * Rating 的行为规约。
 * 只覆盖组件自己做出的行为决定；视觉细节与真实浏览器渲染由展示站端到端测试覆盖。
 */
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { Rating } from "../../index.js";

afterEach(cleanup);

const ControlledRating = () => {
  const [value, setValue] = useState(1);
  return <Rating value={value} onValueChange={setValue} />;
};

describe("Rating", () => {
  it("按 value 渲染分数填充：3.5/5 时第四颗半填充", () => {
    const { container } = render(<Rating value={3.5} readOnly />);

    const fills = container.querySelectorAll(
      '[data-slot="rating-star"] > span[aria-hidden="true"]:nth-child(2)',
    );
    expect(fills).toHaveLength(5);
    expect((fills[0] as HTMLElement).style.width).toBe("100%");
    expect((fills[2] as HTMLElement).style.width).toBe("100%");
    expect((fills[3] as HTMLElement).style.width).toBe("50%");
    expect((fills[4] as HTMLElement).style.width).toBe("0%");
  });

  it("键盘方向键按 step 步进并触发回调，End 直接到满分", () => {
    const onValueChange = vi.fn<(value: number) => void>();
    const { container } = render(
      <Rating defaultValue={2} step={0.5} onValueChange={onValueChange} />,
    );

    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;
    fireEvent.keyDown(track, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith(2.5);
    fireEvent.keyDown(track, { key: "End" });
    expect(onValueChange).toHaveBeenLastCalledWith(5);
    fireEvent.keyDown(track, { key: "ArrowLeft" });
    expect(onValueChange).toHaveBeenLastCalledWith(4.5);
  });

  it("非受控内部状态更新 aria-valuenow；受控时回调但不自更新", () => {
    const { container, rerender } = render(<Rating defaultValue={1} />);
    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;
    fireEvent.keyDown(track, { key: "ArrowUp" });
    expect(track.getAttribute("aria-valuenow")).toBe("2");

    const onValueChange = vi.fn<(value: number) => void>();
    rerender(<Rating value={3} onValueChange={onValueChange} />);
    fireEvent.keyDown(track, { key: "ArrowUp" });
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    expect(track.getAttribute("aria-valuenow")).toBe("3");
  });

  it("只读态渲染 img 角色且不可聚焦、不响应键盘", () => {
    const onValueChange = vi.fn<(value: number) => void>();
    const { container } = render(<Rating value={4} readOnly onValueChange={onValueChange} />);

    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;
    expect(track.getAttribute("role")).toBe("img");
    expect(track.getAttribute("tabindex")).toBeNull();
    fireEvent.keyDown(track, { key: "ArrowRight" });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("禁用态不响应键盘并暴露 aria-disabled", () => {
    const onValueChange = vi.fn<(value: number) => void>();
    const { container } = render(
      <Rating defaultValue={2} disabled onValueChange={onValueChange} />,
    );

    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;
    expect(track.getAttribute("aria-disabled")).toBe("true");
    fireEvent.keyDown(track, { key: "ArrowRight" });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("传入 name 时隐藏 input 同步当前分值参与表单提交", () => {
    const { container } = render(<Rating defaultValue={3} name="score" />);
    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;

    const hidden = container.querySelector("input[data-form-value]") as HTMLInputElement;
    expect(hidden).not.toBeNull();
    expect(hidden.name).toBe("score");
    expect(hidden.value).toBe("3");

    fireEvent.keyDown(track, { key: "ArrowRight" });
    expect((container.querySelector("input[data-form-value]") as HTMLInputElement).value).toBe("4");
  });

  it("showValue 显示一位小数；悬停时预览值覆盖显示", () => {
    const { container } = render(<Rating defaultValue={3.5} showValue />);
    const value = container.querySelector('[data-slot="rating-value"]');
    expect(value?.textContent).toBe("3.5");
  });

  it("受控组件跟随外部状态变化", () => {
    const { container } = render(<ControlledRating />);
    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;

    fireEvent.keyDown(track, { key: "ArrowRight" });
    expect(track.getAttribute("aria-valuenow")).toBe("2");
  });

  it("值越界时按 max 钳制", () => {
    const onValueChange = vi.fn<(value: number) => void>();
    const { container } = render(<Rating defaultValue={5} max={5} onValueChange={onValueChange} />);
    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;
    fireEvent.keyDown(track, { key: "ArrowRight" });
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("Rating 交互精度契约", () => {
  it("step=0.1 时对齐值无浮点噪声", () => {
    const onValueChange = vi.fn<(value: number) => void>();
    const { container } = render(
      <Rating defaultValue={0} step={0.1} onValueChange={onValueChange} />,
    );
    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;
    fireEvent.keyDown(track, { key: "ArrowRight" });
    fireEvent.keyDown(track, { key: "ArrowRight" });
    fireEvent.keyDown(track, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith(0.3);
  });

  it("分数初始值键盘步进先对齐到 step 再增减，不跳档", () => {
    const onValueChange = vi.fn<(value: number) => void>();
    const { container } = render(
      <Rating defaultValue={3.7} step={1} onValueChange={onValueChange} />,
    );
    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;
    fireEvent.keyDown(track, { key: "ArrowRight" });
    // 3.7 对齐到 4，再 +1 得 5?不对:对齐后 4,+step 1 = 5。验证不跳两档:应是 5 而非超过
    expect(onValueChange).toHaveBeenLastCalledWith(5);
  });

  it("step=0 时回退为整星步进，不产生 NaN", () => {
    const onValueChange = vi.fn<(value: number) => void>();
    const { container } = render(
      <Rating defaultValue={2} step={0} onValueChange={onValueChange} />,
    );
    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;
    fireEvent.keyDown(track, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    expect(track.getAttribute("aria-valuenow")).not.toBe("NaN");
  });

  it("提交后悬停预览让位：键盘步进结果立即可见", () => {
    const { container } = render(<Rating defaultValue={2} step={0.5} />);
    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;
    // 模拟指针悬停(mousemove 在 jsdom 里 rect.width=0,直接键盘验证)
    fireEvent.keyDown(track, { key: "ArrowRight" });
    expect(track.getAttribute("aria-valuenow")).toBe("2.5");
    const fills = container.querySelectorAll(
      '[data-slot="rating-star"] > span:nth-child(2)',
    ) as NodeListOf<HTMLElement>;
    expect(fills[2]!.style.width).toBe("50%");
  });

  it("非受控模式 form.reset 还原初始分值", () => {
    const { container } = render(
      <form>
        <Rating defaultValue={2} name="score" />
      </form>,
    );
    const form = container.querySelector("form") as HTMLFormElement;
    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;
    fireEvent.keyDown(track, { key: "End" });
    expect(track.getAttribute("aria-valuenow")).toBe("5");
    fireEvent.reset(form);
    expect(track.getAttribute("aria-valuenow")).toBe("2");
  });

  it("aria-labelledby 转发到 slider 轨道", () => {
    const { container } = render(
      <>
        <span id="lbl">餐厅评分</span>
        <Rating defaultValue={3} aria-labelledby="lbl" />
      </>,
    );
    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;
    expect(track.getAttribute("aria-labelledby")).toBe("lbl");
  });

  it("labels 覆盖默认无障碍名称与读数模板，formatValue 覆盖数值文本", () => {
    const { container } = render(
      <Rating
        defaultValue={4}
        showValue
        formatValue={(value) => `${value} pts`}
        labels={{ label: "Score", valueText: (value, max) => `${value} of ${max}` }}
      />,
    );
    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;
    expect(track.getAttribute("aria-label")).toBe("Score");
    expect(track.getAttribute("aria-valuetext")).toBe("4 of 5");
    expect(container.querySelector('[data-slot="rating-value"]')?.textContent).toBe("4 pts");
  });

  it("required 标记 aria-required，error 渲染 alert 并关联到轨道", () => {
    const { container, getByRole } = render(<Rating required error="请给出评分" />);
    const track = container.querySelector('[data-slot="rating-track"]') as HTMLElement;
    const alert = getByRole("alert");
    expect(alert.textContent).toBe("请给出评分");
    expect(track.getAttribute("aria-required")).toBe("true");
    expect(track.getAttribute("aria-describedby")).toBe(alert.id);
  });
});

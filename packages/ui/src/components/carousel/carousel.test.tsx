/**
 * Carousel 单元测试：验证翻页按钮、循环模式、指示点跳转、键盘方向键与计数器同步。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Carousel,
  CarouselContent,
  CarouselCounter,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../index.js";

afterEach(cleanup);

describe("Carousel", () => {
  it("支持上一张/下一张按钮翻页、边界禁用与计数器同步", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn<(index: number) => void>();

    render(
      <Carousel aria-label="器物画廊" onIndexChange={onIndexChange}>
        <CarouselContent>
          <CarouselItem>第一张</CarouselItem>
          <CarouselItem>第二张</CarouselItem>
          <CarouselItem>第三张</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <CarouselCounter />
      </Carousel>,
    );

    const prev = screen.getByRole("button", { name: "上一张" });
    const next = screen.getByRole("button", { name: "下一张" });
    expect((prev as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText("01 / 03")).toBeTruthy();

    await user.click(next);
    expect(onIndexChange).toHaveBeenCalledWith(1);
    expect(screen.getByText("02 / 03")).toBeTruthy();
    expect((prev as HTMLButtonElement).disabled).toBe(false);

    await user.click(next);
    expect(screen.getByText("03 / 03")).toBeTruthy();
    expect((next as HTMLButtonElement).disabled).toBe(true);
  });

  it("支持 loop 循环、指示点跳转与键盘方向键切页", async () => {
    const user = userEvent.setup();
    render(
      <Carousel loop aria-label="循环画廊">
        <CarouselContent>
          <CarouselItem>作品 A</CarouselItem>
          <CarouselItem>作品 B</CarouselItem>
          <CarouselItem>作品 C</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <CarouselDots />
        <CarouselCounter />
      </Carousel>,
    );

    await user.click(screen.getByRole("button", { name: "上一张" }));
    expect(screen.getByText("03 / 03")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "切换到第 2 张" }));
    expect(screen.getByText("02 / 03")).toBeTruthy();

    const track = screen.getByRole("region", { name: "循环画廊" });
    track.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("03 / 03")).toBeTruthy();
  });

  it("支持 labels 覆盖无障碍文案，受控 index 不随点击自行变化", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn<(index: number) => void>();
    render(
      <Carousel
        index={1}
        onIndexChange={onIndexChange}
        labels={{
          region: "Gallery",
          previous: "Prev",
          next: "Next",
          goTo: (index, count) => `Slide ${index} of ${count}`,
        }}
      >
        <CarouselContent>
          <CarouselItem>A</CarouselItem>
          <CarouselItem>B</CarouselItem>
          <CarouselItem>C</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <CarouselDots />
        <CarouselCounter />
      </Carousel>,
    );

    expect(screen.getByRole("region", { name: "Gallery" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onIndexChange).toHaveBeenCalledWith(2);
    expect(screen.getByText("02 / 03")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Slide 1 of 3" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
    expect(screen.getByRole("button", { name: "Prev" })).toBeTruthy();
  });

  it("未指定 aria-label 时同屏多实例自动生成唯一地标名称", () => {
    render(
      <>
        <Carousel>
          <CarouselContent>
            <CarouselItem>第一组</CarouselItem>
          </CarouselContent>
        </Carousel>
        <Carousel>
          <CarouselContent>
            <CarouselItem>第二组</CarouselItem>
          </CarouselContent>
        </Carousel>
      </>,
    );

    const regions = screen.getAllByRole("region");
    expect(regions).toHaveLength(2);
    expect(regions[0]?.getAttribute("aria-label")).not.toBe(regions[1]?.getAttribute("aria-label"));
  });
});

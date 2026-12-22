/**
 * Carousel 的样式定义：工作室触感轮播视口、磨砂导航浮钮与弹性指示胶囊。
 */
import { cva } from "class-variance-authority";
import type { CarouselLabels } from "./carousel.types.js";

export const DEFAULT_CAROUSEL_LABELS: CarouselLabels = {
  region: "画廊轮播",
  previous: "上一张",
  next: "下一张",
  goTo: (index) => `切换到第 ${index} 张`,
};

export const carouselTrackVariants = cva(
  "flex scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      orientation: {
        horizontal: "snap-x snap-mandatory flex-row overflow-x-auto overflow-y-hidden",
        vertical: "snap-y snap-mandatory flex-col overflow-x-hidden overflow-y-auto",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  },
);

export const carouselNavButtonVariants = cva(
  "box-border inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-solid border-border/85 bg-card/88 text-foreground shadow-[inset_0_1px_0_var(--ui-specular),0_4px_14px_-4px_color-mix(in_oklab,var(--ui-shadow-color)_16%,transparent)] backdrop-blur-md transition-[background-color,border-color,transform,opacity] duration-(--ui-duration-fast) ease-(--ui-ease-out) outline-none hover:bg-card hover:border-foreground/25 active:scale-95 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-35 motion-reduce:transition-none",
);

export const carouselDotVariants = cva(
  "box-border h-2 cursor-pointer rounded-full border-0 p-0 transition-[width,background-color] duration-(--ui-duration-fast) ease-(--ui-ease-out) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "w-6 bg-signal",
        false: "w-2 bg-foreground/25 hover:bg-foreground/45",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);

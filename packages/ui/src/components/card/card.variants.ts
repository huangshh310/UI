import { cva } from "class-variance-authority";

export const cardVariants = cva(
  "group/card relative flex flex-col rounded-2xl border border-solid text-card-foreground",
  {
    variants: {
      variant: {
        default:
          "border-border bg-card shadow-[inset_0_1px_0_var(--ui-specular),0_1px_2px_color-mix(in_oklab,var(--ui-shadow-color)_5%,transparent)]",
        elevated:
          "border-border bg-card shadow-[inset_0_1px_0_var(--ui-specular),0_10px_28px_-10px_color-mix(in_oklab,var(--ui-shadow-color)_14%,transparent)]",
        interactive:
          "border-border bg-card shadow-[inset_0_1px_0_var(--ui-specular),0_2px_8px_-2px_color-mix(in_oklab,var(--ui-shadow-color)_7%,transparent)] transition-[border-color,box-shadow,transform] duration-(--ui-duration-fast) ease-out hover:-translate-y-0.5 hover:border-input hover:shadow-md active:translate-y-0 motion-reduce:transform-none",
        glass:
          "border-border/80 bg-card/74 shadow-[inset_0_1px_0_var(--ui-specular),0_4px_18px_-4px_color-mix(in_oklab,var(--ui-shadow-color)_8%,transparent)] backdrop-blur-xl backdrop-saturate-150",
        subtle: "border-transparent bg-muted/65 shadow-none",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export const cardMediaVariants = cva(
  "relative overflow-hidden bg-muted first:rounded-t-2xl last:rounded-b-2xl [&_img]:block [&_img]:size-full [&_img]:object-cover [&_img]:transition-transform [&_img]:duration-(--ui-duration-slow) [&_img]:ease-(--ui-ease-out) group-hover/card:data-[zoom=true]:[&_img]:scale-[1.03] motion-reduce:[&_img]:transition-none",
  {
    variants: {
      aspect: {
        auto: "",
        video: "aspect-video",
        wide: "aspect-[16/9]",
        square: "aspect-square",
      },
    },
    defaultVariants: {
      aspect: "auto",
    },
  },
);

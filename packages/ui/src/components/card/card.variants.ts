import { cva } from "class-variance-authority";

export const cardVariants = cva(
  "group/card relative flex flex-col rounded-2xl border border-solid text-card-foreground",
  {
    variants: {
      variant: {
        default: "border-transparent bg-card shadow-xs",
        elevated: "border-transparent bg-card shadow-md",
        interactive:
          "border-transparent bg-card shadow-xs transition-[box-shadow,transform] duration-(--ui-duration-fast) ease-(--ui-ease-out) hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0 motion-reduce:transform-none",
        glass: "border-transparent bg-card/85 shadow-sm backdrop-blur-xl",
        subtle: "border-transparent bg-secondary/75 shadow-none",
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

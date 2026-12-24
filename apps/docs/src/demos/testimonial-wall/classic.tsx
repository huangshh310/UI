"use client";

import { TestimonialWall } from "@matt-ui/motion";
import { TESTIMONIAL_WALL_SAMPLE_ITEMS } from "./data";

export default function TestimonialWallClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[1040px] py-2">
      <TestimonialWall
        variant="classic"
        eyebrow="团队真实反馈"
        title="从初创原型到核心生产系统"
        items={TESTIMONIAL_WALL_SAMPLE_ITEMS}
        columns={3}
        speed={24}
        height={580}
      />
    </div>
  );
}

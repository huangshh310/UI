"use client";

import { TestimonialWall } from "@matt-ui/motion";
import { TESTIMONIAL_WALL_SAMPLE_ITEMS } from "./data";

export default function TestimonialWallBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[1040px] py-2">
      <TestimonialWall
        eyebrow="客户评价"
        title="深受产品与研发团队信赖"
        items={TESTIMONIAL_WALL_SAMPLE_ITEMS}
        columns={3}
        speed={26}
        height={580}
      />
    </div>
  );
}

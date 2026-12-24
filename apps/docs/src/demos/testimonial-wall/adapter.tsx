"use client";

import { TestimonialWall } from "@matt-ui/motion";

interface ExternalReviewPayload {
  tag: string;
  heading: string;
  records: readonly {
    uid: string;
    body: string;
    author: string;
    jobTitle: string;
    org: string;
    stars: number;
    isVerified: boolean;
  }[];
}

const EXTERNAL_REVIEWS: ExternalReviewPayload = {
  tag: "企业用户证言",
  heading: "来自私有化与多团队研发一线",
  records: [
    {
      uid: "rev-1",
      body: "通过 adapter 直接对接内部评价接口，数据结构变更不需要改写组件本体，维护边界很清晰。",
      author: "苏明远",
      jobTitle: "研发总监",
      org: "启元软件",
      stars: 5,
      isVerified: true,
    },
    {
      uid: "rev-2",
      body: "两列布局在侧栏详情页与窄屏落地页中信息密度刚好，悬停单列缓停让阅读长评很舒服。",
      author: "谢清越",
      jobTitle: "增长产品经理",
      org: "云禾互动",
      stars: 5,
      isVerified: true,
    },
    {
      uid: "rev-3",
      body: "键盘 Tab 聚焦单条评价后列会自动微调到视口内，屏幕阅读器也只会播报第一组内容。",
      author: "方砚",
      jobTitle: "无障碍体验工程师",
      org: "朗月科技",
      stars: 5,
      isVerified: true,
    },
    {
      uid: "rev-4",
      body: "鼠标可以直接按住单列上下拖拽擦洗，松手后的惯性衰减很顺滑，不会和整页滚动冲突。",
      author: "黎安",
      jobTitle: "资深前端",
      org: "知微平台",
      stars: 4,
      isVerified: false,
    },
  ],
};

export default function TestimonialWallAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[780px] py-2">
      <TestimonialWall
        data={EXTERNAL_REVIEWS}
        adapter={(source) => ({
          eyebrow: source.tag,
          title: source.heading,
          items: source.records.map((rec) => ({
            id: rec.uid,
            quote: rec.body,
            name: rec.author,
            role: rec.jobTitle,
            company: rec.org,
            rating: rec.stars,
            verified: rec.isVerified,
          })),
        })}
        columns={2}
        speed={24}
        height={460}
      />
    </div>
  );
}

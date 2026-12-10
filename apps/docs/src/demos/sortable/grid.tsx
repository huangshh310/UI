"use client";

import { Sortable } from "@matt-ui/motion";
import { useState } from "react";

const ASSETS = [
  { id: "cover", title: "封面主视觉", subtitle: "2400×1260 · PNG", badge: "2.1MB" },
  { id: "hero", title: "首页横幅", subtitle: "1920×640 · WebP", badge: "860KB" },
  { id: "icon", title: "应用图标", subtitle: "1024×1024 · SVG", badge: "12KB" },
  { id: "promo", title: "推广卡片", subtitle: "1200×630 · PNG", badge: "1.4MB" },
  { id: "empty", title: "空状态插画", subtitle: "800×600 · SVG", badge: "96KB" },
  { id: "avatar", title: "默认头像组", subtitle: "512×512 · WebP", badge: "220KB" },
];

export default function SortableGridDemo() {
  const [order, setOrder] = useState(ASSETS.map((asset) => asset.id));

  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <Sortable
        ariaLabel="媒体资产排序网格"
        layout="grid"
        density="compact"
        items={ASSETS}
        value={order}
        onValueChange={setOrder}
      />
      <span className="font-mono text-xs text-muted-foreground">
        网格模式：方向键上下跨行换位，拖拽按二维落点插入 · {order.join(" → ")}
      </span>
    </div>
  );
}

"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Separator,
  Switch,
} from "@matt-ui/ui";
import { useState } from "react";

export default function CardPreferencesDemo() {
  const [darkroom, setDarkroom] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [digest, setDigest] = useState(true);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>工作室浏览偏好</CardTitle>
        <CardDescription>按需调整画廊光感、微动效节奏与每日灵感投递。</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3.5 pt-1">
        <Switch
          checked={darkroom}
          onCheckedChange={setDarkroom}
          label="暗室护眼氛围"
          description="夜间自动降低高光反差并保留釉面层次。"
        />
        <Separator />
        <Switch
          checked={reducedMotion}
          onCheckedChange={setReducedMotion}
          label="减弱弹性微动效"
          description="关闭卡片悬停抬升与图片缓动缩放。"
        />
        <Separator />
        <Switch
          checked={digest}
          onCheckedChange={setDigest}
          label="每日样本速递"
          description="早间 09:00 推送 1 组精选开源交互组件。"
        />
      </CardContent>
    </Card>
  );
}

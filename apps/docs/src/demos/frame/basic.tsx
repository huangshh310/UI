"use client";
/**
 * Frame 基本用法：header/panel/footer 三段节段容器。
 */
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@matt-ui/ui";

export default function FrameBasicDemo() {
  return (
    <Frame className="mx-auto w-full max-w-md">
      <FrameHeader>
        <FrameTitle>发布流程</FrameTitle>
        <FrameDescription>每一次发布按顺序经历三个阶段</FrameDescription>
      </FrameHeader>
      <FramePanel>
        <h2 className="text-sm font-semibold">构建产物</h2>
        <p className="text-sm text-muted-foreground">组件库与内核在 CI 中并行构建并校验。</p>
      </FramePanel>
      <FrameFooter>
        <p className="text-xs text-muted-foreground">预计用时 4 分钟</p>
      </FrameFooter>
    </Frame>
  );
}

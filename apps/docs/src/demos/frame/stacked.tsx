"use client";
/**
 * Stacked / Dense 布局与 inverse、ghost 变体。
 */
import { Frame, FrameDescription, FrameHeader, FramePanel, FrameTitle } from "@matt-ui/ui";

export default function FrameStackedDemo() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <Frame stacked>
        <FrameHeader>
          <FrameTitle>堆叠面板</FrameTitle>
          <FrameDescription>相邻面板共享接缝边框</FrameDescription>
        </FrameHeader>
        <FramePanel>
          <p className="text-sm">第一块内容</p>
        </FramePanel>
        <FramePanel>
          <p className="text-sm">第二块内容</p>
        </FramePanel>
      </Frame>
      <div className="grid gap-4 sm:grid-cols-2">
        <Frame variant="inverse">
          <FramePanel fit>
            <p className="text-sm">inverse：面板底色反转</p>
          </FramePanel>
        </Frame>
        <Frame variant="ghost" dense>
          <FramePanel fit>
            <p className="text-sm">ghost + dense：无外框</p>
          </FramePanel>
        </Frame>
      </div>
    </div>
  );
}

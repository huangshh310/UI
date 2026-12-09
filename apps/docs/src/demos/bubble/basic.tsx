"use client";

import {
  Attachment,
  AttachmentBody,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  Avatar,
  Bubble,
  BubbleContent,
  BubbleMeta,
} from "@matt-ui/ui";

export default function BubbleBasicDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-end gap-2.5">
        <Avatar name="林澈" size="sm" />
        <Bubble align="start" variant="paper" tail>
          <BubbleContent>
            刚导出新版陶瓷釉面样张，这次把高光顶边和深色卡片阶梯都校准了。
          </BubbleContent>
          <BubbleMeta>林澈 · 11:24</BubbleMeta>
        </Bubble>
      </div>

      <div className="flex flex-col items-end">
        <Bubble align="end" variant="signal" tail>
          <BubbleContent className="flex flex-col gap-2.5">
            <span>质感非常克制！把参考图也一并附在这里，方便直接对比：</span>
            <Attachment size="sm" variant="glass">
              <AttachmentMedia>
                <img src="/demos/ai-image-reveal/ceramic.jpg" alt="陶瓷釉面样张" />
              </AttachmentMedia>
              <AttachmentBody>
                <AttachmentTitle>ceramic-glaze.jpg</AttachmentTitle>
                <AttachmentDescription>3.2 MB · 2400×1800</AttachmentDescription>
              </AttachmentBody>
            </Attachment>
          </BubbleContent>
          <BubbleMeta>已读 · 11:25</BubbleMeta>
        </Bubble>
      </div>
    </div>
  );
}

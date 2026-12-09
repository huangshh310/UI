"use client";

import {
  Accordion,
  Button,
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@matt-ui/ui";

export default function AccordionInFrameDemo() {
  return (
    <div className="w-full max-w-md">
      <Frame spacing="sm">
        <FrameHeader>
          <FrameTitle>部署前常见问题</FrameTitle>
          <FrameDescription>上线生产环境前请确认以下三项默认策略。</FrameDescription>
        </FrameHeader>
        <FramePanel className="px-4 py-0">
          <Accordion
            variant="default"
            className="border-y-0"
            defaultValue={["cache"]}
            items={[
              {
                value: "cache",
                title: "静态资源缓存周期如何配置？",
                content: "构建产物的哈希静态文件默认设置一年强缓存，HTML 入口按按需重验证刷新。",
              },
              {
                value: "rollback",
                title: "发布异常时能否秒级回滚？",
                content: "每次部署保留不可变快照，在发布记录中点击任意历史版本即可原子切换流量。",
              },
              {
                value: "env",
                title: "环境变量会暴露给浏览器吗？",
                content: "仅带有公开前缀的变量会内联进客户端包，密钥类变量只存在于服务端运行时。",
              },
            ]}
          />
        </FramePanel>
        <FrameFooter className="flex-row items-center justify-between">
          <span className="text-xs text-muted-foreground">仍有疑问？可查阅完整运维手册。</span>
          <Button size="sm" variant="outline">
            查看文档
          </Button>
        </FrameFooter>
      </Frame>
    </div>
  );
}

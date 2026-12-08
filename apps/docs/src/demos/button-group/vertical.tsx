"use client";
/**
 * 纵向拼接与分隔线：侧边栏式的操作堆叠。
 */
import { Button, ButtonGroup, ButtonGroupSeparator } from "@matt-ui/ui";
import { Archive, Download, Share2, Trash2 } from "lucide-react";

export default function ButtonGroupVerticalDemo() {
  return (
    <div className="flex items-center justify-center">
      <ButtonGroup orientation="vertical" aria-label="文件操作">
        <Button variant="outline" className="justify-start">
          <Download /> 下载副本
        </Button>
        <Button variant="outline" className="justify-start">
          <Share2 /> 分享链接
        </Button>
        <ButtonGroupSeparator orientation="horizontal" />
        <Button variant="outline" className="justify-start">
          <Archive /> 归档项目
        </Button>
        <Button variant="outline" className="justify-start text-destructive">
          <Trash2 /> 删除
        </Button>
      </ButtonGroup>
    </div>
  );
}

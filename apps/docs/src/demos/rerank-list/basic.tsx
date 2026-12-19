"use client";

import { RerankList, type RerankQuery } from "@matt-ui/motion";
import { BookText, FileClock, MessagesSquare, NotebookText } from "lucide-react";

const docs = { name: "开发手册", logo: <BookText className="text-trail-strong" /> };
const notes = { name: "更新记录", logo: <NotebookText className="text-commit-fix" /> };
const support = { name: "支持工单", logo: <MessagesSquare className="text-info" /> };
const log = { name: "运维记录", logo: <FileClock className="text-destructive" /> };

const queries: RerankQuery[] = [
  {
    id: "rotation",
    query: "如何在不中断服务的情况下更换 API 密钥？",
    chunks: [
      {
        id: "create",
        title: "访问控制 › 创建密钥",
        snippet: "在工作区的开发者设置中生成密钥，密钥只显示一次。",
        source: docs,
        similarity: 0.92,
        relevance: 0.29,
        reason: "介绍了创建步骤，未说明如何平滑切换。",
      },
      {
        id: "rotate",
        title: "访问控制 › 双密钥轮换",
        snippet: "先部署新密钥，确认旧密钥的调用量归零后再将其停用。",
        source: docs,
        similarity: 0.87,
        relevance: 0.97,
        reason: "给出了不中断服务的操作顺序和停用条件。",
      },
      {
        id: "overlap",
        title: "版本 2.8 · 密钥并行生效",
        snippet: "一个服务账号可以同时启用两把密钥，方便分批更新实例。",
        source: notes,
        similarity: 0.82,
        relevance: 0.89,
      },
      {
        id: "retry",
        title: "灰度发布期间出现 401",
        snippet: "后台队列仍在使用旧配置，重新加载凭据后请求恢复正常。",
        source: support,
        similarity: 0.78,
        relevance: 0.64,
      },
      {
        id: "storage",
        title: "凭据存储规范",
        snippet: "应用从密钥管理服务获取凭据，日志中只保留密钥编号。",
        source: log,
        similarity: 0.74,
        relevance: 0.13,
      },
      {
        id: "verify",
        title: "上线检查 › 确认密钥切换完成",
        snippet: "按密钥编号查看最近一小时的调用记录，检查定时任务和备用节点。",
        source: log,
        similarity: 0.65,
        relevance: 0.81,
      },
    ],
  },
  {
    id: "billing",
    query: "订单取消后，为什么还显示扣款？",
    topK: 2,
    chunks: [
      {
        id: "cancel",
        title: "订单管理 › 取消订阅",
        snippet: "取消订阅后，本期服务仍可使用至账期结束。",
        source: docs,
        similarity: 0.93,
        relevance: 0.36,
      },
      {
        id: "status",
        title: "银行卡预授权与实际扣款",
        snippet: "预授权只冻结额度。订单取消后，银行会在处理完成时释放额度。",
        source: docs,
        similarity: 0.89,
        relevance: 0.96,
      },
      {
        id: "refund",
        title: "退款申请入口",
        snippet: "已完成支付的订单，可在账单详情中申请退款。",
        source: docs,
        similarity: 0.78,
        relevance: 0.51,
      },
      {
        id: "hold",
        title: "取消订单后仍有待处理交易",
        snippet: "账单显示为待入账时，可凭预授权编号向发卡行查询解冻进度。",
        source: support,
        similarity: 0.76,
        relevance: 0.91,
      },
      {
        id: "invoice",
        title: "开票规则调整",
        snippet: "按当月实际入账金额生成发票，已撤销的交易不计入开票总额。",
        source: notes,
        similarity: 0.71,
        relevance: 0.24,
      },
      {
        id: "timeout",
        title: "支付超时与冲正记录",
        snippet: "支付请求超时后系统会主动向银行发送撤销指令。",
        source: log,
        similarity: 0.69,
        relevance: 0.64,
      },
    ],
  },
  {
    id: "sync",
    query: "离线编辑的笔记在联网后如何合并？",
    chunks: [
      {
        id: "offline",
        title: "笔记 › 开启离线模式",
        snippet: "将最近使用的笔记保留在本地，方便在无网络时访问。",
        source: docs,
        similarity: 0.91,
        relevance: 0.25,
      },
      {
        id: "save",
        title: "移动端自动保存",
        snippet: "编辑时每隔数秒将本次改动写入本地队列。",
        source: notes,
        similarity: 0.86,
        relevance: 0.56,
      },
      {
        id: "merge",
        title: "同步规则 › 按段落合并",
        snippet: "联网后会逐段比对版本，不同段落的修改自动合并到同一份笔记。",
        source: docs,
        similarity: 0.81,
        relevance: 0.98,
      },
      {
        id: "conflict",
        title: "两台设备改了同一段文字",
        snippet: "同段冲突会保留两个版本，作者可以在对照视图中逐项选择。",
        source: support,
        similarity: 0.77,
        relevance: 0.94,
      },
      {
        id: "history",
        title: "历史版本与回滚",
        snippet: "每次合并都会保存还原点，可在版本历史中恢复合并前的内容。",
        source: docs,
        similarity: 0.74,
        relevance: 0.75,
      },
      {
        id: "queue",
        title: "同步队列积压排查",
        snippet: "检查本地队列长度和最近一次成功上传的时间。",
        source: log,
        similarity: 0.71,
        relevance: 0.48,
      },
    ],
  },
];

export function RerankListBasic() {
  return <RerankList queries={queries} />;
}

/**
 * TurnCelebration 的类型定义：一次性回合庆祝编排的公开契约。
 */
import type { ComponentProps } from "react";

/** 庆祝编排的视觉变体 */
export type TurnCelebrationVariant = "steps" | "constellation";

/** 一个已完成步骤的描述 */
export interface TurnCelebrationStep {
  /** 步骤唯一 id，用作列表 key */
  id: string;
  /** 步骤文案：庆祝动画是装饰性的，步骤状态完全由这段文本承载 */
  label: string;
}

/** useTurnCelebration 的入参 */
export interface UseTurnCelebrationOptions {
  /**
   * 回合唯一 id。播放记录按 id 记忆：同一 id 重挂载（标签页切换、
   * 会话窗口重排）不会重播，这是「一次性」语义的核心。
   * 播放裁决在挂载瞬间冻结；同一组件实例复用于新回合时，
   * 应以 key={turnId} 强制重挂载获得新一轮裁决。
   */
  turnId: string;
  /**
   * 回合完成时刻（毫秒时间戳）。只有完成于新鲜度窗口（4 秒）之内的
   * 回合才值得庆祝；重开旧会话时回合早已冷却，保持安静。
   * 缺省或未来时刻（时钟偏移）一律不播放。
   */
  completedAt?: number;
  /** 播放窗口时长（毫秒）：庆祝动画的最长可见时间，超时后回到静态完成态 */
  durationMs: number;
}

/** useTurnCelebration 的返回 */
export interface UseTurnCelebrationResult {
  /** 当前是否处于播放窗口内 */
  shouldPlay: boolean;
  /** 立即结束播放并记入播放记录（例如用户在动画中途关闭了面板） */
  markPlayed: () => void;
}

/** 组件内部生成的无障碍文案 */
export interface TurnCelebrationLabels {
  /** 已完成步骤列表的默认无障碍名称 */
  stepsList: string;
}

export interface TurnCelebrationProps extends Omit<ComponentProps<"div">, "children"> {
  /**
   * 回合唯一 id，一次性播放记录按 id 记忆。
   * 同一组件实例复用于新回合时，应以 key={turnId} 强制重挂载获得新一轮裁决。
   */
  turnId: string;
  /** 回合完成时刻（毫秒时间戳）；缺省或超过 4 秒前的旧回合直接呈现静态完成态 */
  completedAt?: number;
  /** 已完成的步骤清单，文本始终可读、不依赖动画 */
  steps: TurnCelebrationStep[];
  /** 视觉变体：steps 步骤气泡点亮，constellation 星座网络描画，默认 steps */
  variant?: TurnCelebrationVariant;
  /** 播放窗口时长（毫秒）上限；缺省按步骤数与编排节奏自动推导 */
  durationMs?: number;
  /** 覆盖组件内部默认无障碍文案 */
  labels?: Partial<TurnCelebrationLabels>;
}

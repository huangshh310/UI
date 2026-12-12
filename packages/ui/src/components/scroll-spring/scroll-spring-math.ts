/**
 * ScrollSpring 的弹簧数学：速度弹簧 + 增长速率前馈。
 *
 * 设计灵感来自 monocode（MIT License）useBottomChatMotion 的 stepFollowSpring，
 * 按 matt-ui 约定重写：monocode 用真实 scrollTop 钉底 + 内容 transform 回拉滑翔，
 * 这里采用热路径直写 scrollTop 的形态（不引入 transform 视觉偏移，
 * sticky 子元素与文本选择行为都保持原生）。
 *
 * 核心思想：流式更新按突发生长到达，逐条 ease 会让视图一顿一顿；
 * 弹簧用 EMA 学习内容的增长速率并以同速滑行（前馈），再叠加一个
 * 趋向末端的弹簧项，稳态流读起来是一次连续滑动。
 * 单位都是 px / 60fps 帧。
 */

/** 帧间速度保留率（越高滑翔越久） */
const SPRING_DAMPING = 0.7;
/** 趋向末端的拉力（越高越紧） */
const SPRING_STIFFNESS = 0.05;
/** 惯性质量（越高起步与停步越慢） */
const SPRING_MASS = 1.25;
/** 增长速率 EMA 的跟踪率 */
const SPRING_GROWTH_EMA = 0.12;
/**
 * 增长中的最大尾随窗口（px）：宁可尾随移动的末端最多这么多，
 * 也不贴着跳变的边缘；流停后弹簧闭合剩余缺口。
 */
const SPRING_MAX_LEAD_PX = 32;
/** 单帧最大速度（px/帧，约 1080px/s）：爆发式增长不会瞬移 */
const SPRING_MAX_SPEED = 18;
/** 积分步长（帧）：固定小步长保证不同帧率下轨迹一致 */
const INTEGRATION_STEP = 0.5;
/** 视为贴底的收敛阈值（px） */
export const SCROLL_SPRING_SETTLED_PX = 0.25;

/** 弹簧状态：当前追赶速度与学到的增长速率 */
export interface FollowSpring {
  /** 弹簧速度（px/帧） */
  velocity: number;
  /** 增长速率估计（px/帧，EMA） */
  growth: number;
}

/** 创建归零的弹簧状态 */
export const createFollowSpring = (): FollowSpring => ({ velocity: 0, growth: 0 });

/** 弹簧是否静止：速度与增长速率都低到不影响画面 */
export const followSpringIdle = (spring: FollowSpring): boolean =>
  spring.velocity < 0.05 && spring.growth < 0.05;

/**
 * 推进弹簧一个帧片，返回本帧应滚动的距离与剩余缺口。
 *
 * @param spring 弹簧状态（原地更新 velocity/growth）
 * @param dist 当前缺口：目标 scrollTop − 当前 scrollTop
 * @param frames 距上一帧经过的 60fps 帧数
 * @param growthPx 自上次采样以来内容末端新长出的像素（负增长表示内容收缩）
 */
export const stepFollowSpring = (
  spring: FollowSpring,
  dist: number,
  frames: number,
  growthPx: number,
): { delta: number; dist: number } => {
  // 增长速率 EMA：内容明显收缩时清零重学，避免用旧速率冲进收缩区
  if (growthPx < -1) {
    spring.growth = 0;
  } else {
    const observed = Math.min(SPRING_MAX_SPEED, Math.max(0, growthPx) / Math.max(1, frames));
    spring.growth += SPRING_GROWTH_EMA * (observed - spring.growth);
  }

  const lead = Math.min(spring.growth * 9, SPRING_MAX_LEAD_PX);
  let traveled = 0;
  let remaining = Math.max(0, dist);
  let budget = frames;

  // 固定小步长积分：弹簧项追随「缺口 − 尾随窗口」，前馈项同速滑行
  while (budget > 0 && remaining > 0) {
    const h = Math.min(INTEGRATION_STEP, budget);
    budget -= h;
    const pull = Math.max(0, remaining - lead);
    spring.velocity +=
      h *
      ((SPRING_DAMPING * spring.velocity + SPRING_STIFFNESS * pull) / SPRING_MASS -
        spring.velocity);
    spring.velocity = Math.min(spring.velocity, SPRING_MAX_SPEED - spring.growth);
    spring.velocity = Math.max(0, spring.velocity);
    const move = Math.min(remaining, (spring.velocity + spring.growth) * h);
    remaining -= move;
    traveled += move;
  }

  // 每个子步的移动都被夹在剩余缺口内，traveled 不会超过初始 dist，永不越过目标
  return { delta: traveled, dist: remaining };
};

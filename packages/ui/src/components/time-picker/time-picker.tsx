"use client";

/**
 * TimePicker：时间选择器。值模型为 "HH:mm" / "HH:mm:ss"（24h 存储）或 null，
 * 触发器为可键盘输入的文本框（输入解析 + 失焦/Enter 步长吸附，非法回退并报错），
 * 浮层为 scroll-snap 滚动列（时/分/秒/上下午），支持 min/max、禁用谓词与表单隐藏 input。
 * 浮层锚定输入框（Positioner anchor），输入框不担任 popover 触发器以免打字被切换语义干扰。
 * 交互与状态逻辑集中在 use-time-picker-controller，本文件只做部件装配。
 */
import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { TimePickerInput } from "./time-picker-input.js";
import { TimePickerMessage } from "./time-picker-parts.js";
import { TimePickerPopup } from "./time-picker-popup.js";
import type { TimePickerProps } from "./time-picker.types.js";
import { useTimePickerController } from "./use-time-picker-controller.js";

export const TimePicker = (props: TimePickerProps) => {
  const controller = useTimePickerController(props);
  const { state } = controller;

  return (
    <div
      data-slot="time-picker"
      className={cn("flex w-full max-w-xs flex-col gap-1.5 font-sans", props.className)}
      style={props.style}
    >
      {props.label && (
        <label
          id={controller.labelId}
          htmlFor={controller.triggerId}
          className="text-[13px] font-medium tracking-tight text-foreground"
        >
          {props.label}
        </label>
      )}
      {props.name && <input type="hidden" name={props.name} value={controller.hiddenValue} />}
      <Popover.Root
        open={state.open}
        onOpenChange={(next) => !props.readOnly && state.setOpen(next)}
      >
        <TimePickerInput {...controller.inputProps} />
        <TimePickerPopup
          popupId={controller.popupId}
          anchor={controller.anchor}
          align={props.align ?? "start"}
          radius={props.radius ?? "md"}
          parts={state.parts}
          opts={controller.opts}
          showNow={props.showNow ?? false}
          onCommit={state.commitParts}
          onNow={state.now}
          onClose={() => state.setOpen(false)}
        />
      </Popover.Root>
      <TimePickerMessage id={controller.messageId} error={controller.error} hint={props.hint} />
    </div>
  );
};

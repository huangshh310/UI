/**
 * Form 内部样式上下文：把表单级 controlVariant/controlSize/controlRadius 与文案传给子部件。
 */
import { createContext, useContext } from "react";
import type {
  FormControlRadius,
  FormControlSize,
  FormControlVariant,
  FormLabels,
} from "./form.types.js";
import { DEFAULT_FORM_LABELS } from "./form.variants.js";

export interface FormStyleContextValue {
  controlVariant: FormControlVariant;
  controlSize: FormControlSize;
  controlRadius: FormControlRadius;
  labels: FormLabels;
}

export const FormStyleContext = createContext<FormStyleContextValue>({
  controlVariant: "default",
  controlSize: "md",
  controlRadius: "md",
  labels: DEFAULT_FORM_LABELS,
});

export const useFormStyle = () => useContext(FormStyleContext);

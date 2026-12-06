/**
 * Form 内部样式上下文：把表单级 controlVariant/controlSize/controlRadius 传给控制件。
 */
import { createContext, useContext } from "react";
import type { FormControlRadius, FormControlSize, FormControlVariant } from "./form.types.js";

export interface FormStyleContextValue {
  controlVariant: FormControlVariant;
  controlSize: FormControlSize;
  controlRadius: FormControlRadius;
}

export const FormStyleContext = createContext<FormStyleContextValue>({
  controlVariant: "default",
  controlSize: "md",
  controlRadius: "md",
});

export const useFormStyle = () => useContext(FormStyleContext);

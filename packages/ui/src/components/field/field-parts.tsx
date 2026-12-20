/**
 * Field 的内部视觉部件：标签、描述与错误。
 * 可访问性关联由 底层字段原语 自动完成。
 */
import { Field as BaseField } from "@base-ui/react/field";

export const FieldLabel = ({
  label,
  required,
  optionalLabel,
}: {
  label: string;
  required: boolean;
  /** 非必填时显示的选填提示；为空时不渲染 */
  optionalLabel?: string;
}) => (
  <BaseField.Label
    data-slot="field-label"
    className="inline-flex items-center gap-1.5 text-[13px] font-medium tracking-tight text-foreground"
  >
    <span>
      {label}
      {required && (
        <span aria-hidden="true" className="ml-0.5 text-destructive">
          *
        </span>
      )}
    </span>
    {optionalLabel && !required && (
      <span data-slot="field-optional" className="text-[11px] font-normal text-muted-foreground">
        {optionalLabel}
      </span>
    )}
  </BaseField.Label>
);

export const FieldDescription = ({ description }: { description: string }) => (
  <BaseField.Description
    data-slot="field-description"
    className="m-0 text-xs leading-relaxed text-muted-foreground"
  >
    {description}
  </BaseField.Description>
);

const FIELD_ERROR_CLASS =
  "m-0 text-xs font-medium text-destructive transition-opacity duration-(--ui-duration-fast) data-starting-style:opacity-0";

export const FieldError = ({ message }: { message?: string }) =>
  message ? (
    <BaseField.Error match={true} data-slot="field-error" className={FIELD_ERROR_CLASS}>
      {message}
    </BaseField.Error>
  ) : (
    <BaseField.Error data-slot="field-error" className={FIELD_ERROR_CLASS} />
  );

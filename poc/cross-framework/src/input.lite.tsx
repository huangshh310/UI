import { useStore } from "@builder.io/mitosis";

type InputProps = {
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
};

export default function Input(props: InputProps) {
  const state = useStore({
    value: props.value ?? "",
    handleInput(event: any) {
      state.value = event.target.value;
      props.onValueChange?.(state.value);
    },
  });

  return (
    <input
      value={state.value}
      placeholder={props.placeholder}
      disabled={props.disabled}
      onInput={(event) => state.handleInput(event)}
      css={{
        minHeight: "38px",
        border: "1px solid #d6d3d1",
        borderRadius: "8px",
        padding: "0 12px",
        fontFamily: "system-ui",
        fontSize: "14px",
      }}
    />
  );
}

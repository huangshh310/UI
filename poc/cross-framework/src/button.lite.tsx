type ButtonProps = {
  variant?: "primary" | "secondary";
  disabled?: boolean;
  onClick?: () => void;
  children?: any;
};

export default function Button(props: ButtonProps) {
  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={() => props.onClick?.()}
      class="mui-button"
      data-variant={props.variant ?? "primary"}
      css={{
        ".mui-button": {
          border: "0",
          borderRadius: "8px",
          padding: "8px 12px",
          fontFamily: "system-ui",
          fontSize: "14px",
          fontWeight: "500",
          cursor: "pointer",
        },
        ".mui-button[data-variant='primary']": {
          backgroundColor: "#4f46e5",
          color: "#ffffff",
        },
        ".mui-button[data-variant='secondary']": {
          backgroundColor: "#e7e5e4",
          color: "#1c1917",
        },
        ".mui-button:disabled": {
          cursor: "not-allowed",
          opacity: "0.5",
        },
      }}
    >
      {props.children}
    </button>
  );
}

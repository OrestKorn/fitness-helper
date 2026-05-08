interface Props {
  disabled?: boolean;
  onClick: () => void;
  label?: string;
}

export function ContinueButton({ disabled, onClick, label = "Continue" }: Props) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="px-12 py-3 rounded-full text-white font-semibold transition disabled:cursor-not-allowed"
      style={{
        background: disabled
          ? "linear-gradient(90deg, #c5e9d8, #b9e1d2)"
          : "linear-gradient(90deg, #3fbf86, #2fa873)",
      }}
    >
      {label}
    </button>
  );
}

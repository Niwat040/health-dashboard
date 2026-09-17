export default function Button({
  children,
  className = "",
  type = "button",
  onClick,
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      {...props}
      className={`
        rounded-xl
        px-4
        py-2
        font-medium
        bg-blue-600
        text-white
        hover:bg-blue-700
        disabled:opacity-50
        disabled:cursor-not-allowed
        transition
        ${className}
      `}
    >
      {children}
    </button>
  );
}
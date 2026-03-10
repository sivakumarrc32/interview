import "./Button.css"

export default function Button({
  text = "Button",
  type = "submit",
  className = "",
  onClick,           // ✅ added
  disabled = false,  // ✅ added
}) {
  return (
    <button
      type={type}
      className={`button ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {text}
    </button>
  );
}
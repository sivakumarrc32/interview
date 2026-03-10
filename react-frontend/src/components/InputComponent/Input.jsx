import "./Input.css"

export default function Input({
  type="text",
  name,
  value,
  onChange,
  label="Sample",
  className="",
  placeholder=" "
}) {
  return (
    <div className="input-group">

      <input
        className={`input-field ${className}`}
        type={type}
        name={name}          // ✅ IMPORTANT
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />

      {label && <label className="input-label">{label}</label>}

    </div>
  );
}
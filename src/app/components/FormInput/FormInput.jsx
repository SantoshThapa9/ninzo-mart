// components/FormInput.jsx
import clsx from "clsx";

export default function FormInput({
  id,
  type = "text",
  label,
  placeholder,
  value,
  onChange,
  icon: Icon,
  rightElement,
  autoComplete,
}) {
  return (
    <div className="formGroup">
      <label htmlFor={id} className="label">
        {label}
      </label>
      {Icon && <Icon className="icon" size={16} />}
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        className={clsx("input", Icon && "inputWithIcon")}
      />
      {rightElement}
    </div>
  );
}
//isnt used yet

import { SelectHTMLAttributes, forwardRef } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helper?: string;
  error?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, helper, error, options, placeholder, className = "", id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-malim-black">
            {label}
            {props.required && <span className="text-malim-danger ml-0.5">*</span>}
          </label>
        )}
        {helper && <p className="text-xs text-malim-subtle">{helper}</p>}
        <select
          ref={ref}
          id={inputId}
          className={`w-full px-3 py-2.5 text-sm bg-white border rounded-lg text-malim-black transition-colors focus:outline-none focus:ring-2 focus:ring-malim-black focus:ring-offset-0 ${
            error ? "border-malim-danger" : "border-malim-border"
          } ${className}`}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="text-xs text-malim-danger">{error}</p>}
      </div>
    );
  }
);

Select.displayName = "Select";

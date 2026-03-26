import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helper?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, helper, error, className = "", id, ...props }, ref) => {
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
        <input
          ref={ref}
          id={inputId}
          className={`w-full px-3 py-2.5 text-sm bg-white border rounded-lg text-malim-black placeholder:text-malim-subtle transition-colors focus:outline-none focus:ring-2 focus:ring-malim-black focus:ring-offset-0 ${
            error ? "border-malim-danger" : "border-malim-border"
          } ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-malim-danger">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";

"use client";

import { TextareaHTMLAttributes, forwardRef, useState } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helper?: string;
  error?: string;
  maxWords?: number;
}

function countWords(text: string): number {
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, helper, error, maxWords, className = "", id, onChange, value, defaultValue, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    const [wordCount, setWordCount] = useState(() =>
      countWords(String(value || defaultValue || ""))
    );

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setWordCount(countWords(e.target.value));
      onChange?.(e);
    };

    const isOver = maxWords !== undefined && wordCount > maxWords;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-malim-black">
            {label}
            {props.required && <span className="text-malim-danger ml-0.5">*</span>}
          </label>
        )}
        {helper && <p className="text-xs text-malim-subtle">{helper}</p>}
        <textarea
          ref={ref}
          id={inputId}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          rows={4}
          className={`w-full px-3 py-2.5 text-sm bg-white border rounded-lg text-malim-black placeholder:text-malim-subtle transition-colors resize-none focus:outline-none focus:ring-2 focus:ring-malim-black focus:ring-offset-0 ${
            error || isOver ? "border-malim-danger" : "border-malim-border"
          } ${className}`}
          {...props}
        />
        <div className="flex items-center justify-between">
          {error && <p className="text-xs text-malim-danger">{error}</p>}
          {maxWords && (
            <p className={`text-xs ml-auto ${isOver ? "text-malim-danger" : "text-malim-subtle"}`}>
              {wordCount} / {maxWords} words
            </p>
          )}
        </div>
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

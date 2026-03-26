"use client";

import { useState, KeyboardEvent } from "react";

interface ChipInputProps {
  label?: string;
  helper?: string;
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

export function ChipInput({ label, helper, value, onChange, placeholder = "Type and press Enter" }: ChipInputProps) {
  const [input, setInput] = useState("");

  const addTag = () => {
    const trimmed = input.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setInput("");
  };

  const removeTag = (tag: string) => {
    onChange(value.filter((t) => t !== tag));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    } else if (e.key === "Backspace" && input === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-malim-black">{label}</label>}
      {helper && <p className="text-xs text-malim-subtle">{helper}</p>}
      <div className="min-h-[44px] w-full px-3 py-2 bg-white border border-malim-border rounded-lg flex flex-wrap gap-1.5 focus-within:ring-2 focus-within:ring-malim-black focus-within:ring-offset-0 transition-all">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 bg-malim-active text-malim-black text-xs px-2 py-1 rounded"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="text-malim-subtle hover:text-malim-black"
            >
              ×
            </button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addTag}
          placeholder={value.length === 0 ? placeholder : ""}
          className="flex-1 min-w-[120px] text-sm bg-transparent outline-none placeholder:text-malim-subtle"
        />
      </div>
    </div>
  );
}

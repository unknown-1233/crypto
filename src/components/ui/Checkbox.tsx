import * as React from "react";

interface CheckboxProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export function Checkbox({
  label,
  checked = false,
  onCheckedChange,
  id,
  className,
  ...props
}: CheckboxProps) {
  const inputId = id || label.toLowerCase().replace(/\s+/g, "-");
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onCheckedChange?.(e.target.checked);
  };
  return (
    <div className={`flex items-start gap-2 mb-3 ${className ?? ""}`}>
      <input
        id={inputId}
        type="checkbox"
        checked={checked}
        onChange={handleChange}
        className="w-4 h-4 rounded border border-input bg-background checked:bg-primary checked:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 shrink-0"
        {...props}
      />
      <label htmlFor={inputId} className="text-sm cursor-pointer select-none">
        {label}
      </label>
    </div>
  );
}

import type { InputHTMLAttributes } from "react";

const control =
  "w-full bg-transparent border-b border-hairline focus:border-foreground outline-none py-2 text-sm";

type Common = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
};

function Label({ label, required }: { label: string; required?: boolean }) {
  return (
    <span className="eyebrow block mb-2">
      {label}
      {required && " *"}
    </span>
  );
}

/** Labelled text input. Extra props (type, autoComplete, placeholder…) pass through to <input>. */
export function TextField({
  label,
  value,
  onChange,
  required,
  ...input
}: Common & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <label className="block">
      <Label label={label} required={required} />
      <input
        {...input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className={control}
      />
    </label>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  required,
  placeholder,
}: Common & { placeholder?: string }) {
  return (
    <label className="block">
      <Label label={label} required={required} />
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        rows={5}
        className={control}
      />
    </label>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  required,
  options,
}: Common & { options: readonly string[] }) {
  return (
    <label className="block">
      <Label label={label} required={required} />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className={control}
      >
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

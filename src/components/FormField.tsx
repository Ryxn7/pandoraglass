import type { InputHTMLAttributes } from "react";

type Common = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
};

function Label({ label, required }: { label: string; required?: boolean }) {
  return (
    <span className="mb-2 block text-[0.95rem] font-medium">
      {label}
      {!required && <span className="font-normal text-steel"> (optional)</span>}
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
        className="inp"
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
        className="inp"
      />
    </label>
  );
}

/** A set of options shown as buttons; behaves as a radio group. */
export function ChoiceField({
  label,
  value,
  onChange,
  required,
  options,
  name,
}: Common & { options: readonly string[]; name: string }) {
  return (
    <fieldset>
      <legend className="p-0">
        <Label label={label} required={required} />
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o}
              checked={value === o}
              onChange={() => onChange(o)}
              required={required}
              className="peer sr-only"
            />
            <span className="block rounded-full border border-line bg-white px-4 py-2.5 transition-colors duration-150 peer-checked:border-edge peer-checked:bg-edge peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-edge hover:border-edge/60">
              {o}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

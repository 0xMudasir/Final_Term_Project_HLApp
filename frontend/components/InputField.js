'use client';

export default function InputField({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder = '',
  required = false,
  options, // when provided, renders a <select>
  ...props
}) {
  const base =
    'w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm text-ink-800 shadow-soft outline-none transition-all duration-200 placeholder:text-ink-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-500/30';

  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-sm font-medium text-ink-700">
          {label}
          {required && <span className="text-red-500"> *</span>}
        </span>
      )}
      {options ? (
        <select name={name} value={value} onChange={onChange} required={required} className={base} {...props}>
          <option value="">Select…</option>
          {options.map((opt) => (
            <option key={opt.value ?? opt} value={opt.value ?? opt}>
              {opt.label ?? opt}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={base}
          {...props}
        />
      )}
    </label>
  );
}

import { useState } from 'react';
import { Loader2, CheckCircle2 } from 'lucide-react';

export default function DynamicFormRenderer({
  fields = [],
  onSubmit,
  submitLabel = 'Complete Free Registration',
  submitting = false,
  disabled = false,
  buttonStyleObj = {},
  buttonClass = 'rounded-lg',
}) {
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});

  const sortedFields = [...fields].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const setFieldValue = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const toggleCheckboxOption = (name, option) => {
    const current = Array.isArray(values[name]) ? values[name] : [];
    const updated = current.includes(option)
      ? current.filter((v) => v !== option)
      : [...current, option];
    setFieldValue(name, updated);
  };

  const validate = () => {
    const nextErrors = {};
    for (const field of sortedFields) {
      const val = values[field.name];
      const isEmpty =
        val === undefined ||
        val === null ||
        (typeof val === 'string' && val.trim() === '') ||
        (Array.isArray(val) && val.length === 0);

      if (field.required && isEmpty) {
        nextErrors[field.name] = `${field.label} is required`;
        continue;
      }

      if (!isEmpty) {
        if (field.type === 'email' && !/^\S+@\S+\.\S+$/.test(String(val).trim())) {
          nextErrors[field.name] = 'Please enter a valid email address';
        } else if (field.type === 'phone' && !/^[+\d\s()-]{7,20}$/.test(String(val).trim())) {
          nextErrors[field.name] = 'Please enter a valid phone number';
        } else if (field.type === 'number' && Number.isNaN(Number(val))) {
          nextErrors[field.name] = 'Please enter a valid number';
        }
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (disabled || submitting) return;
    if (!validate()) return;
    onSubmit?.(values);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
      {sortedFields.map((field) => {
        const val = values[field.name] ?? (field.type === 'checkbox' ? [] : '');
        const fieldError = errors[field.name];

        return (
          <div key={field.id || field.name}>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {field.label}
              {field.required && <span className="text-rose-500 ml-1">*</span>}
            </label>

            {field.type === 'short_text' && (
              <input
                type="text"
                disabled={disabled}
                placeholder={field.placeholder || ''}
                value={val}
                onChange={(e) => setFieldValue(field.name, e.target.value)}
                className="saas-input"
              />
            )}

            {field.type === 'long_text' && (
              <textarea
                rows={3}
                disabled={disabled}
                placeholder={field.placeholder || ''}
                value={val}
                onChange={(e) => setFieldValue(field.name, e.target.value)}
                className="saas-input"
              />
            )}

            {field.type === 'email' && (
              <input
                type="email"
                disabled={disabled}
                placeholder={field.placeholder || 'you@example.com'}
                value={val}
                onChange={(e) => setFieldValue(field.name, e.target.value)}
                className="saas-input"
              />
            )}

            {field.type === 'phone' && (
              <input
                type="tel"
                disabled={disabled}
                placeholder={field.placeholder || '+91 98765 43210'}
                value={val}
                onChange={(e) => setFieldValue(field.name, e.target.value)}
                className="saas-input"
              />
            )}

            {field.type === 'number' && (
              <input
                type="number"
                disabled={disabled}
                placeholder={field.placeholder || ''}
                value={val}
                onChange={(e) => setFieldValue(field.name, e.target.value)}
                className="saas-input"
              />
            )}

            {field.type === 'date' && (
              <input
                type="date"
                disabled={disabled}
                value={val}
                onChange={(e) => setFieldValue(field.name, e.target.value)}
                className="saas-input"
              />
            )}

            {field.type === 'dropdown' && (
              <select
                disabled={disabled}
                value={val}
                onChange={(e) => setFieldValue(field.name, e.target.value)}
                className="saas-input"
              >
                <option value="">{field.placeholder || 'Select an option'}</option>
                {(field.options || []).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            )}

            {field.type === 'radio' && (
              <div className="space-y-2 pt-1">
                {(field.options || []).map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer"
                  >
                    <input
                      type="radio"
                      disabled={disabled}
                      name={field.name}
                      value={opt}
                      checked={val === opt}
                      onChange={(e) => setFieldValue(field.name, e.target.value)}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            )}

            {field.type === 'checkbox' && (
              <div className="space-y-2 pt-1">
                {(field.options || []).map((opt) => {
                  const checked = Array.isArray(val) && val.includes(opt);
                  return (
                    <label
                      key={opt}
                      className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={checked}
                        onChange={() => toggleCheckboxOption(field.name, opt)}
                        className="rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {fieldError && <p className="mt-1 text-xs text-rose-600">{fieldError}</p>}
          </div>
        );
      })}

      <button
        type="submit"
        disabled={disabled || submitting}
        style={buttonStyleObj}
        className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed ${buttonClass} ${
          !buttonStyleObj?.backgroundColor ? 'bg-indigo-600 text-white hover:bg-indigo-700' : ''
        }`}
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Submitting Registration...</span>
          </>
        ) : (
          <>
            <CheckCircle2 className="w-4 h-4" />
            <span>{submitLabel}</span>
          </>
        )}
      </button>
    </form>
  );
}

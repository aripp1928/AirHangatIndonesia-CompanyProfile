export default function Field({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  children,
  className = '',
  full = false,
}) {
  return (
    <div className={`form-field ${error ? 'has-error' : ''} ${full ? 'form-field--full' : ''} ${className}`.trim()}>
      <label htmlFor={htmlFor}>
        {label}
        {required ? <span className="form-field__required"> *</span> : null}
      </label>
      {children}
      {error ? (
        <span className="form-field__error">{error}</span>
      ) : hint ? (
        <span className="form-field__hint">{hint}</span>
      ) : null}
    </div>
  );
}

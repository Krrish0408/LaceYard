export default function Field({ label, id, error, ...props }) {
  return <div className="checkout-field"><label htmlFor={id}>{label}</label><input id={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} autoComplete="off" {...props} />{error && <p id={`${id}-error`} className="field-error">{error}</p>}</div>
}

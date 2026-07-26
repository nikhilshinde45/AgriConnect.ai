const Checkbox = ({ label, error, className = '', ...props }) => (
  <label className={`flex items-start gap-3 cursor-pointer group ${className}`}>
    <input
      type="checkbox"
      className="mt-0.5 h-4 w-4 rounded border-border text-primary-600 focus:ring-primary-500 cursor-pointer transition-all duration-200"
      {...props}
    />
    <span className="text-sm text-foreground">{label}</span>
    {error && <p className="text-xs text-danger-600">{error}</p>}
  </label>
);

export default Checkbox;

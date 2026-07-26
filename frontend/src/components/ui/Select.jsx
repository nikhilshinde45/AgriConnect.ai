const Select = ({ label, error, helperText, options = [], placeholder, className = '', ...props }) => (
  <div className="space-y-1.5">
    {label && <label className="block text-sm font-medium text-foreground">{label}</label>}
    <select
      className={`
        w-full h-11 rounded-lg border bg-surface px-4 py-2.5 text-sm text-foreground
        transition-all duration-200 ease-out appearance-none cursor-pointer
        focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500
        disabled:bg-surface-overlay disabled:cursor-not-allowed
        ${error ? 'border-danger-300 focus:border-danger-500 focus:ring-danger-500/20' : 'border-border hover:border-muted/50'}
        ${className}
      `}
      style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '16px' }}
      {...props}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((opt) => (
        <option key={opt.value ?? opt} value={opt.value ?? opt}>
          {opt.label ?? opt}
        </option>
      ))}
    </select>
    {error && <p className="text-xs text-danger-600 font-medium">{error}</p>}
    {helperText && !error && <p className="text-xs text-muted">{helperText}</p>}
  </div>
);

export default Select;

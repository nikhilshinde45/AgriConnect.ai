const Textarea = ({ label, error, helperText, rows = 4, className = '', ...props }) => (
  <div className="space-y-1.5">
    {label && <label className="block text-sm font-medium text-foreground">{label}</label>}
    <textarea
      rows={rows}
      className={`
        w-full rounded-lg border bg-surface px-4 py-2.5 text-sm text-foreground
        placeholder:text-muted transition-all duration-200 ease-out resize-y min-h-[100px]
        focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500
        ${error ? 'border-danger-300 focus:border-danger-500 focus:ring-danger-500/20' : 'border-border hover:border-muted/50'}
        ${className}
      `}
      {...props}
    />
    {error && <p className="text-xs text-danger-600 font-medium">{error}</p>}
    {helperText && !error && <p className="text-xs text-muted">{helperText}</p>}
  </div>
);

export default Textarea;

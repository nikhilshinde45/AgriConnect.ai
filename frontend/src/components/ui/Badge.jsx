const variants = {
  default: 'bg-surface-overlay text-foreground border-l-2 border-border',
  primary: 'bg-primary-50 text-primary-700 border-l-2 border-primary-500',
  success: 'bg-success-50 text-success-700 border-l-2 border-success-500',
  warning: 'bg-warning-50 text-warning-700 border-l-2 border-warning-500',
  danger: 'bg-danger-50 text-danger-700 border-l-2 border-danger-500',
  info: 'bg-info-50 text-info-700 border-l-2 border-info-500',
};

const Badge = ({ children, variant = 'default', className = '' }) => (
  <span
    className={`
      inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase
      ${variants[variant]} ${className}
    `}
  >
    {children}
  </span>
);

export default Badge;

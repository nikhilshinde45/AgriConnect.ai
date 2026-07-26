import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 shadow-sm shadow-primary-600/20 active:bg-primary-800',
  secondary: 'bg-slate-900 text-white hover:bg-slate-800 shadow-sm active:bg-slate-950',
  outline: 'border border-border bg-surface text-foreground hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700',
  success: 'bg-success-600 text-white hover:bg-success-700 shadow-sm active:bg-success-800',
  danger: 'bg-danger-600 text-white hover:bg-danger-700 shadow-sm active:bg-danger-800',
  ghost: 'text-muted hover:bg-surface-overlay hover:text-foreground',
  white: 'bg-white text-primary-700 hover:bg-primary-50 shadow-sm shadow-black/5 active:bg-primary-100',
  'white-outline': 'border-2 border-white/30 text-white hover:bg-white/10 active:bg-white/20',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 h-8',
  md: 'px-4 py-2 text-sm gap-2 h-10',
  lg: 'px-5 py-2.5 text-base gap-2 h-12',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  type = 'button',
  className = '',
  leftIcon,
  rightIcon,
  ...props
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`
        inline-flex items-center justify-center font-medium rounded-lg
        transition-all duration-200 ease-out active:scale-[0.98]
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
        ${variants[variant]} ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      {...props}
    >
      {loading ? <Loader2 className="animate-spin w-4 h-4" /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
};

export default Button;

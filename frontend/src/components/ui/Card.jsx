const Card = ({ children, className = '', hover = false, padding = true, ...props }) => (
  <div
    className={`
      bg-surface rounded-xl border border-border
      shadow-sm
      ${hover ? 'transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-primary-200' : ''}
      ${padding ? 'p-5' : ''}
      ${className}
    `}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader = ({ children, className = '' }) => (
  <div className={`pb-4 border-b border-border ${className}`}>
    {children}
  </div>
);

export const CardBody = ({ children, className = '' }) => (
  <div className={`py-4 ${className}`}>
    {children}
  </div>
);

export const CardFooter = ({ children, className = '' }) => (
  <div className={`pt-4 border-t border-border ${className}`}>
    {children}
  </div>
);

export default Card;

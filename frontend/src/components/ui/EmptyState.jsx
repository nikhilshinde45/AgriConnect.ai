import Button from './Button';

const EmptyState = ({
  icon: Icon,
  title = 'No data found',
  description = 'There is nothing to show here yet.',
  actionLabel,
  onAction,
}) => (
  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
    {Icon && (
      <div className="w-16 h-16 rounded-full bg-surface-overlay flex items-center justify-center mb-5 border border-border">
        <Icon className="text-3xl text-muted w-8 h-8" />
      </div>
    )}
    <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
    <p className="text-sm text-muted max-w-sm mb-6">{description}</p>
    {actionLabel && onAction && (
      <Button onClick={onAction}>{actionLabel}</Button>
    )}
  </div>
);

export default EmptyState;

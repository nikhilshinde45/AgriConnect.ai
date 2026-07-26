import { Loader2 } from 'lucide-react';

const Loader = ({ size = 'md', fullScreen = false, text }) => {
  const sizes = { sm: 'h-6 w-6', md: 'h-10 w-10', lg: 'h-14 w-14' };
  const iconSizes = { sm: 14, md: 20, lg: 24 };

  const leafSpinner = (
    <div className="relative flex items-center justify-center">
      <div className={`${sizes[size]} rounded-full border-[3px] border-surface-overlay border-t-primary-500 animate-spin`} />
      {fullScreen && (
        <div className="absolute inset-0 flex items-center justify-center text-primary-500">
          <Loader2 size={iconSizes[size]} className="animate-spin" />
        </div>
      )}
    </div>
  );

  const content = (
    <div className="flex flex-col items-center gap-4">
      {leafSpinner}
      {text && <p className="text-sm text-muted font-medium tracking-wide animate-pulse">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface/90 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return <div className="flex items-center justify-center py-20">{content}</div>;
};

export default Loader;

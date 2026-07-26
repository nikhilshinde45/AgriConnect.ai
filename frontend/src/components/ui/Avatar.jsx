const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-12 w-12 text-base', xl: 'h-16 w-16 text-xl' };

const Avatar = ({ name, src, size = 'md', className = '' }) => {
  const initials = name
    ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'Avatar'}
        className={`rounded-full object-cover shadow-sm ${sizes[size]} ${className}`}
      />
    );
  }

  return (
    <div
      className={`
        rounded-full bg-gradient-to-br from-primary-400 to-primary-700
        text-white font-semibold flex items-center justify-center shadow-sm
        ${sizes[size]} ${className}
      `}
    >
      {initials}
    </div>
  );
};

export default Avatar;

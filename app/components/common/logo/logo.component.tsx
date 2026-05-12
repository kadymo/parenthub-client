interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ className = '', size = 'md' }: LogoProps) {
  const sizeClasses = {
    sm: 'text-xl',
    md: 'text-3xl',
    lg: 'text-5xl',
  };

  const paddingClasses = {
    sm: 'px-1.5 py-0.5 rounded-md ml-0.5',
    md: 'px-2 py-1 rounded-lg ml-1',
    lg: 'px-3 py-1.5 rounded-xl ml-1.5',
  };

  return (
    <div
      role="img"
      aria-label="ParentHub Logo"
      className={`flex items-center font-black tracking-tighter select-none ${sizeClasses[size]} ${className}`}
    >
      <span className="text-white">Parent</span>
      <span className={`bg-primary text-secondary ${paddingClasses[size]}`}>
        Hub
      </span>
    </div>
  );
}

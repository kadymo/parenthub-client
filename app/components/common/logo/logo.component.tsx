import logoUrl from '@/assets/ParentHub.svg';

interface LogoProps {
  className?: string;
  width?: number | string;
  height?: number | string;
}

export function Logo({
  className = '',
  width = 'auto',
  height = '40',
}: LogoProps) {
  return (
    <img
      src={logoUrl}
      alt="ParentHub Logo"
      className={`block ${className}`}
      style={{ width, height }}
    />
  );
}

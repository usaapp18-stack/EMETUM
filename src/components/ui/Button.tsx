import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  onNavigate?: (path: string) => void;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  href,
  target,
  rel,
  onNavigate,
  onClick,
  className = '',
  disabled,
  children,
  ...props
}) => {
  const sizeClasses = {
    sm: 'btn-chamfer-sm min-h-[40px] py-2.5 px-4 sm:px-5 text-[12px] tracking-[0.1em] sm:tracking-[0.12em]',
    md: 'btn-chamfer-md min-h-[44px] py-3 px-5 sm:px-7 text-[12.5px] sm:text-[13px] tracking-[0.11em] sm:tracking-[0.13em]',
    lg: 'btn-chamfer-lg min-h-[48px] py-3.5 sm:py-4 px-5 sm:px-8 text-[13px] sm:text-[14px] tracking-[0.11em] sm:tracking-[0.14em]',
  };

  const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'btn-chamfer btn-chamfer-framed btn-chamfer-primary font-bold uppercase',
    secondary: 'btn-chamfer btn-chamfer-framed btn-chamfer-secondary font-bold uppercase',
    dark: 'btn-chamfer btn-chamfer-framed btn-chamfer-dark font-bold uppercase',
    outline:
      'btn-chamfer bg-[#E7EAE4] text-[#202623] hover:bg-white hover:text-[#202623] font-bold uppercase',
    ghost:
      'bg-transparent text-[#2C3430] hover:text-[#202623] hover:bg-[#202623]/6 active:bg-[#202623]/10 font-semibold uppercase rounded-sm',
  };

  const sharedClassName = `inline-flex items-center justify-center max-w-full font-sans leading-tight sm:leading-none cursor-pointer select-none whitespace-normal text-center sm:whitespace-nowrap shrink-0 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#136045] focus-visible:outline-offset-2 ${sizeClasses[size]} ${variantClasses[variant]} ${className}`;

  if (href && !disabled && !isLoading) {
    const isExternal = /^https?:\/\//i.test(href) || target === '_blank';
    const resolvedRel = rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined);

    const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (
        isExternal ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0 ||
        !onNavigate
      ) {
        return;
      }
      e.preventDefault();
      onNavigate(href);
    };

    return (
      <a
        href={href}
        target={target}
        rel={resolvedRel}
        onClick={handleAnchorClick}
        className={sharedClassName}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      disabled={disabled || isLoading}
      onClick={onClick}
      className={sharedClassName}
      {...props}
    >
      {isLoading ? (
        <span className="inline-flex items-center gap-2">
          <svg
            className="animate-spin h-4 w-4 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Отправка...</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
};

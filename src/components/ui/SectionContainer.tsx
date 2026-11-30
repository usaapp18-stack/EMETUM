import React from 'react';

interface SectionContainerProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  fullWidth?: boolean;
  paddingY?: 'none' | 'sm' | 'md' | 'lg' | 'hero';
}

export const SectionContainer: React.FC<SectionContainerProps> = ({
  children,
  className = '',
  id,
  fullWidth = false,
  paddingY = 'md',
}) => {
  const pyClasses = {
    none: 'py-0',
    sm: 'py-10 lg:py-14',
    md: 'py-16 lg:py-24',
    lg: 'py-20 lg:py-28',
    hero: 'pt-16 pb-20 lg:pt-24 lg:pb-32',
  };

  return (
    <section id={id} className={`w-full ${pyClasses[paddingY]} ${className}`}>
      {fullWidth ? (
        children
      ) : (
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14">
          {children}
        </div>
      )}
    </section>
  );
};

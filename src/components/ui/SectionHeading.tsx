import React from 'react';

interface SectionHeadingProps {
  label?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  className?: string;
  titleLevel?: 'h1' | 'h2' | 'h3' | 'h4';
  theme?: 'light' | 'dark';
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  label,
  title,
  subtitle,
  align = 'left',
  className = '',
  titleLevel = 'h2',
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const alignClasses = align === 'center' ? 'text-center items-center mx-auto' : 'text-left items-start';

  const TitleTag = titleLevel;

  return (
    <div className={`flex flex-col ${alignClasses} max-w-3xl ${className}`}>
      {label ? (
        <span
          className={`text-xs font-semibold mb-3 sm:mb-4 ${
            isDark ? 'text-[#54CFA3]' : 'text-[#136045]'
          }`}
        >
          {label}
        </span>
      ) : (
        <span className="rule-accent mb-4" aria-hidden="true" />
      )}
      <TitleTag
        className={`tracking-tight text-balance ${
          titleLevel === 'h1'
            ? 'typo-h1'
            : titleLevel === 'h2'
            ? 'typo-h2'
            : titleLevel === 'h3'
            ? 'typo-h3'
            : 'typo-h4'
        } ${isDark ? 'text-[#F3F4F1]' : 'text-[#202623]'}`}
      >
        {title}
      </TitleTag>
      {subtitle && (
        <p
          className={`typo-subtitle mt-4 sm:mt-5 text-pretty ${
            isDark ? 'text-[#F3F4F1]/78' : 'text-[#4B544F]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};

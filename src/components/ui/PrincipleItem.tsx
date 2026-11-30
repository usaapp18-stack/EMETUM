import React from 'react';
import { PrincipleItemData } from '../../types';
import { PrincipleIcon } from './PrincipleIcon';

interface PrincipleItemProps {
  principle: PrincipleItemData;
}

export const PrincipleItem: React.FC<PrincipleItemProps> = ({ principle }) => {
  return (
    <div className="flex flex-col border-t border-[#202623]/18 pt-6 pb-2 group transition-colors duration-200 hover:border-[#197A59]">
      <div className="flex items-center justify-between mb-5">
        <div className="transition-transform duration-200 group-hover:translate-x-0.5">
          <PrincipleIcon number={principle.number} />
        </div>

        <span className="typo-mono-body font-semibold text-[#136045] text-xs tabular-nums">
          {principle.number}.
        </span>
      </div>

      <h3 className="typo-h4 text-[#202623] mb-2.5 font-bold tracking-tight group-hover:text-[#136045] transition-colors">
        {principle.title}
      </h3>

      <p className="typo-body-sm text-[#4B544F] leading-relaxed">
        {principle.description}
      </p>
    </div>
  );
};

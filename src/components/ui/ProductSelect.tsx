import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { ProductItem } from '../../types';

interface ProductSelectProps {
  id?: string;
  labelId?: string;
  products: ProductItem[];
  value: string;
  onChange: (productId: string) => void;
}

export const ProductSelect: React.FC<ProductSelectProps> = ({
  id = 'contact-product',
  labelId,
  products,
  value,
  onChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selected = products.find((p) => p.id === value) || products[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;
      if (event.key === 'Escape') {
        setIsOpen(false);
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const currentIndex = products.findIndex((p) => p.id === value);
        if (currentIndex === -1) return;
        const nextIndex =
          event.key === 'ArrowDown'
            ? (currentIndex + 1) % products.length
            : (currentIndex - 1 + products.length) % products.length;
        onChange(products[nextIndex].id);
      } else if (event.key === 'Enter') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, products, value, onChange]);

  const handleSelect = (productId: string) => {
    onChange(productId);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby={labelId}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer border focus:outline-none ${
          isOpen
            ? 'bg-white border-[#136045] ring-1 ring-[#197A59]'
            : 'bg-[#E7EAE4] border-[#202623]/20 hover:border-[#136045]/70 focus:border-[#136045] focus:ring-1 focus:ring-[#197A59]'
        }`}
      >
        <span className="min-w-0 truncate text-[15px] sm:typo-body">
          <span className="font-bold text-[#202623]">
            {selected ? selected.name : 'Выберите продукт'}
          </span>
          {selected && (
            <>
              <span className="mx-2 text-[#202623]/35" aria-hidden="true">
                ·
              </span>
              <span className="text-[#4B544F] font-medium">
                {selected.category}
              </span>
            </>
          )}
        </span>

        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#136045]' : 'text-[#4B544F]'
          }`}
          strokeWidth={2}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-labelledby={labelId}
          className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-white border border-[#202623]/16 border-t-2 border-t-[#197A59] shadow-[0_18px_42px_rgba(32,38,35,0.14)] divide-y divide-[#202623]/10 max-h-80 overflow-y-auto"
        >
          {products.map((prod) => {
            const isSelected = prod.id === value;
            return (
              <button
                key={prod.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(prod.id)}
                className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#202623] text-[#F3F4F1]'
                    : 'bg-white text-[#202623] hover:bg-[#E7EAE4]'
                }`}
              >
                <div className="min-w-0">
                  <div
                    className={`text-sm sm:text-[15px] font-bold tracking-tight ${
                      isSelected ? 'text-[#F3F4F1]' : 'text-[#202623]'
                    }`}
                  >
                    {prod.name}
                  </div>
                  <div
                    className={`text-xs mt-0.5 font-medium truncate ${
                      isSelected ? 'text-[#54CFA3]' : 'text-[#4B544F]'
                    }`}
                  >
                    {prod.category}
                    {prod.format ? ` · ${prod.format}` : ''}
                  </div>
                </div>

                {isSelected && (
                  <Check
                    className="w-4 h-4 text-[#54CFA3] shrink-0"
                    strokeWidth={2.25}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

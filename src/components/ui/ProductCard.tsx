import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ProductItem } from '../../types';
import { getSafeExternalUrl } from '../../data/products';
import { ProductBlueprintVisual } from '../visuals/ProductBlueprintVisual';

interface ProductCardProps {
  product: ProductItem;
  onSelect: (product: ProductItem) => void;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  compact = false,
}) => {
  const safeExternalUrl = getSafeExternalUrl(product.externalUrl);

  const handleNavigate = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onSelect(product);
  };

  return (
    <article className="group relative flex flex-col justify-between text-left w-full h-full border-t border-[#202623]/20 pt-6 pb-2 transition-colors duration-200 hover:border-[#197A59]">
      <div className="w-full">
        {/* Top Engineering Visual (skipped in compact mode when catalog grows to 10+ products) */}
        {!compact && (
          <a
            href={product.slug}
            onClick={handleNavigate}
            tabIndex={-1}
            aria-hidden="true"
            className="block mb-5 overflow-hidden border border-[#202623]/14 bg-[#E7EAE4] transition-colors duration-200 group-hover:border-[#136045]"
          >
            <ProductBlueprintVisual
              productId={product.id}
              variant={product.blueprintVariant}
            />
          </a>
        )}

        {/* Unboxed Single-Line Metadata */}
        <p className="text-[13px] font-semibold text-[#136045] mb-2">
          <span>{product.category}</span>
          {product.format && (
            <>
              <span className="mx-1.5 text-[#202623]/35" aria-hidden="true">·</span>
              <span className="text-[#4B544F] font-medium">{product.format}</span>
            </>
          )}
        </p>

        {/* Product Name */}
        <h3 className="typo-h4 text-[#202623] group-hover:text-[#136045] transition-colors font-bold tracking-tight">
          <a
            href={product.slug}
            onClick={handleNavigate}
            className="focus:outline-none focus-visible:underline"
          >
            {product.name}
          </a>
        </h3>

        {/* Balanced Short Description */}
        <p className="typo-body-sm text-[#4B544F] mt-2.5 leading-relaxed">
          {product.shortDescription}
        </p>
      </div>

      {/* Action Footer */}
      <div className="w-full pt-3 mt-5 border-t border-[#202623]/12 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        {safeExternalUrl ? (
          <>
            <a
              href={safeExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] typo-body-sm font-bold uppercase tracking-[0.06em] text-[12px] text-[#136045] hover:text-[#202623] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Перейти на сайт</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#197A59]" strokeWidth={2} aria-hidden="true" />
            </a>

            <a
              href={product.slug}
              onClick={handleNavigate}
              className="min-h-[44px] text-[12px] font-semibold text-[#4B544F] hover:text-[#202623] inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Описание</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </>
        ) : (
          <a
            href={product.slug}
            onClick={handleNavigate}
            className="min-h-[44px] typo-body-sm font-bold uppercase tracking-[0.06em] text-[12px] text-[#202623] group-hover:text-[#136045] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{product.actionText}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#197A59] transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
};

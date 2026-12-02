import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Mail, Menu, X, ArrowUpRight, User } from 'lucide-react';
import { EmetumLogo } from '../brand/EmetumLogo';
import { Button } from '../ui/Button';
import { AppLink } from '../ui/AppLink';
import { PRODUCTS } from '../../data/products';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentPath, onNavigate }) => {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const accountPath = user ? (user.role === 'admin' ? '/admin' : '/cabinet') : '/login';
  const accountLabel = user
    ? user.role === 'admin'
      ? 'Кабинет собственника EMETUM'
      : 'Личный кабинет клиента'
    : 'Войти в личный кабинет';

  const readyProducts = PRODUCTS.filter((p) => !p.isCustom);
  const featuredProducts = readyProducts.filter((p) => p.isFeatured).slice(0, 4);

  const navLinks = [
    { label: 'Продукты', path: '/products', hasDropdown: true },
    { label: 'О компании', path: '/about' },
    { label: 'Индивидуальные решения', path: '/individual-solutions' },
    { label: 'Контакты', path: '/contacts' },
  ];

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    setProductsMenuOpen(false);
    onNavigate(path);
  };

  const openDropdown = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setProductsMenuOpen(true);
  };

  const scheduleCloseDropdown = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setProductsMenuOpen(false);
    }, 150);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProductsMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const cleanPath = currentPath.split('?')[0];
  const isAccountActive = ['/login', '/forgot-password', '/reset-password', '/cabinet', '/admin'].includes(
    cleanPath,
  );

  return (
    <header className="sticky top-0 z-50 w-full bg-[#F3F4F1]/94 backdrop-blur-md transition-colors">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14 h-[72px] sm:h-[78px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand Lockup (single clean element) */}
        <AppLink
          to="/"
          onNavigate={handleNavClick}
          className="min-h-[44px] inline-flex items-center focus-visible:outline-2 focus-visible:outline-[#136045] focus-visible:outline-offset-4 text-left transition-opacity hover:opacity-85 shrink-0"
          aria-label="EMETUM — На главную"
        >
          <EmetumLogo size="md" theme="light" />
        </AppLink>

        {/* Zone 2: Clean Single-Line Navigation (Desktop) */}
        <nav
          className="hidden lg:flex items-center gap-7 xl:gap-9 text-[13px] font-bold uppercase tracking-[0.06em] text-[#2C3430]"
          aria-label="Основная навигация"
        >
          {navLinks.map((link) => {
            const isActive =
              cleanPath === link.path ||
              (link.path === '/products' && cleanPath.startsWith('/products/'));

            if (link.hasDropdown) {
              return (
                <div
                  key={link.path}
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={openDropdown}
                  onMouseLeave={scheduleCloseDropdown}
                >
                  <AppLink
                    to="/products"
                    onNavigate={handleNavClick}
                    aria-haspopup="true"
                    aria-expanded={productsMenuOpen}
                    className={`inline-flex items-center gap-1.5 min-h-[44px] py-2 transition-colors whitespace-nowrap shrink-0 hover:text-[#202623] border-b-2 ${
                      isActive
                        ? 'text-[#202623] border-[#197A59]'
                        : 'text-[#2C3430] border-transparent hover:border-[#202623]/25'
                    }`}
                  >
                    <span>{link.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        productsMenuOpen ? 'rotate-180 text-[#136045]' : 'text-[#4B544F]'
                      }`}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </AppLink>

                  {productsMenuOpen && (
                    <div
                      onMouseEnter={openDropdown}
                      onMouseLeave={scheduleCloseDropdown}
                      className="absolute left-0 top-full pt-3 z-50 w-[560px] max-w-[90vw]"
                    >
                      <div className="bg-[#E7EAE4] border border-[#202623]/14 border-t-2 border-t-[#197A59] shadow-[0_20px_48px_rgba(32,38,35,0.12)] p-5 grid grid-cols-12 gap-5">
                        {/* Left Column: Flagship Products */}
                        <div className="col-span-7 pr-4 border-r border-[#202623]/10">
                          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#4B544F] block mb-3">
                            Ключевые системы
                          </span>
                          <div className="flex flex-col space-y-1">
                            {featuredProducts.map((product) => {
                              const isCurrentProduct = cleanPath === product.slug;
                              return (
                                <AppLink
                                  key={product.id}
                                  to={product.slug}
                                  onNavigate={handleNavClick}
                                  className={`group text-left px-3 py-2.5 min-h-[44px] -mx-3 transition-colors flex items-start justify-between gap-2 ${
                                    isCurrentProduct
                                      ? 'bg-[#197A59]/12 text-[#202623]'
                                      : 'hover:bg-[#202623]/5'
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <div className="text-[13px] font-bold tracking-[0.02em] text-[#202623] group-hover:text-[#136045] transition-colors">
                                      {product.name}
                                    </div>
                                    <div className="text-xs text-[#4B544F] mt-0.5 line-clamp-1 normal-case tracking-normal font-medium">
                                      {product.category}
                                    </div>
                                  </div>
                                  <ArrowUpRight
                                    className="w-3.5 h-3.5 text-[#4B544F] group-hover:text-[#136045] shrink-0 mt-0.5 transition-colors"
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                  />
                                </AppLink>
                              );
                            })}
                          </div>
                        </div>

                        {/* Right Column: Catalog Navigation & Custom Dev */}
                        <div className="col-span-5 flex flex-col justify-between">
                          <div>
                            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#4B544F] block mb-2">
                              Навигация
                            </span>
                            <div className="flex flex-col space-y-0.5">
                              <AppLink
                                to="/products"
                                onNavigate={handleNavClick}
                                className="min-h-[44px] inline-flex items-center text-left text-xs font-bold uppercase tracking-[0.08em] text-[#202623] hover:text-[#136045] transition-colors"
                              >
                                Весь каталог ({readyProducts.length}) →
                              </AppLink>
                              <AppLink
                                to="/products#telegram-bots"
                                onNavigate={handleNavClick}
                                className="min-h-[44px] inline-flex items-center text-left text-xs font-semibold uppercase tracking-[0.06em] text-[#2C3430] hover:text-[#136045] transition-colors"
                              >
                                Чат-боты в Telegram →
                              </AppLink>
                              <AppLink
                                to="/individual-solutions"
                                onNavigate={handleNavClick}
                                className="min-h-[44px] inline-flex items-center text-left text-xs font-semibold uppercase tracking-[0.06em] text-[#2C3430] hover:text-[#136045] transition-colors"
                              >
                                Разработка под заказ →
                              </AppLink>
                            </div>
                          </div>

                          <div className="pt-2 mt-2 border-t border-[#202623]/10">
                            <AppLink
                              to="/contacts"
                              onNavigate={handleNavClick}
                              className="min-h-[44px] inline-flex items-center text-left text-xs font-semibold normal-case tracking-normal text-[#136045] hover:text-[#183B2E] transition-colors"
                            >
                              Запросить демо-доступ →
                            </AppLink>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <AppLink
                key={link.path}
                to={link.path}
                onNavigate={handleNavClick}
                className={`min-h-[44px] inline-flex items-center py-2 transition-colors whitespace-nowrap shrink-0 hover:text-[#202623] border-b-2 ${
                  isActive
                    ? 'text-[#202623] border-[#197A59]'
                    : 'text-[#2C3430] border-transparent hover:border-[#202623]/25'
                }`}
              >
                {link.label}
              </AppLink>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA + Portal User Icon */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="hidden sm:block">
            <Button
              size="sm"
              variant="dark"
              href="/contacts"
              onNavigate={handleNavClick}
              className="gap-2"
            >
              <Mail className="w-3.5 h-3.5 text-[#54CFA3] shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Обсудить задачу</span>
            </Button>
          </div>

          <AppLink
            to={accountPath}
            onNavigate={handleNavClick}
            aria-label={accountLabel}
            title={accountLabel}
            className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center border transition-colors focus-visible:outline-2 focus-visible:outline-[#136045] focus-visible:outline-offset-2 ${
              isAccountActive || user
                ? 'bg-[#202623] border-[#202623] text-[#54CFA3]'
                : 'bg-white/80 border-[#202623]/20 text-[#202623] hover:border-[#136045] hover:text-[#136045]'
            }`}
          >
            <User className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
          </AppLink>

          {/* Mobile / Tablet Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#202623] hover:text-[#136045] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" strokeWidth={1.85} />
            ) : (
              <Menu className="w-6 h-6" strokeWidth={1.85} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#F3F4F1] px-5 sm:px-8 py-5 space-y-4 shadow-[0_14px_32px_rgba(32,38,35,0.08)]">
          <nav className="flex flex-col space-y-1" aria-label="Мобильная навигация">
            {navLinks.map((link) => {
              const isActive =
                cleanPath === link.path ||
                (link.path === '/products' && cleanPath.startsWith('/products/'));
              return (
                <div key={link.path}>
                  <AppLink
                    to={link.path}
                    onNavigate={handleNavClick}
                    className={`w-full text-left px-3 py-3 min-h-[44px] text-[14px] font-bold uppercase tracking-[0.06em] transition-colors flex items-center justify-between ${
                      isActive
                        ? 'bg-[#197A59]/12 text-[#202623]'
                        : 'text-[#2C3430] hover:bg-[#202623]/5 hover:text-[#202623]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className="w-3 h-[2px] bg-[#197A59]" aria-hidden="true" />}
                  </AppLink>

                  {link.hasDropdown && (
                    <div className="pl-4 mt-1 mb-2 flex flex-col space-y-0.5 ml-2 border-l border-[#202623]/14">
                      {featuredProducts.map((product) => (
                        <AppLink
                          key={product.id}
                          to={product.slug}
                          onNavigate={handleNavClick}
                          className="min-h-[44px] flex items-center text-left px-3 py-2 text-sm font-medium text-[#4B544F] hover:text-[#136045] transition-colors"
                        >
                          {product.name}
                        </AppLink>
                      ))}
                      <AppLink
                        to="/products#telegram-bots"
                        onNavigate={handleNavClick}
                        className="min-h-[44px] flex items-center text-left px-3 py-2 text-sm font-medium text-[#136045] hover:text-[#183B2E] transition-colors"
                      >
                        Чат-боты в Telegram →
                      </AppLink>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-[#202623]/12 flex flex-col gap-2.5">
            <Button
              size="md"
              variant="primary"
              href="/contacts"
              onNavigate={handleNavClick}
              className="w-full justify-center gap-2"
            >
              <Mail className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Обсудить задачу</span>
            </Button>

            <AppLink
              to={accountPath}
              onNavigate={handleNavClick}
              className="min-h-[44px] w-full px-4 py-2.5 border border-[#202623]/20 bg-white text-[#202623] text-xs font-bold uppercase tracking-[0.06em] inline-flex items-center justify-center gap-2 hover:border-[#136045] hover:text-[#136045] transition-colors"
            >
              <User className="w-4 h-4 text-[#136045] shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>{user ? (user.role === 'admin' ? 'Кабинет собственника' : 'Личный кабинет') : 'Войти в кабинет'}</span>
            </AppLink>
          </div>
        </div>
      )}
    </header>
  );
};

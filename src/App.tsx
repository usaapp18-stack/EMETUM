import { useState, useEffect, lazy, Suspense } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { PRODUCTS } from './data/products';
import { applyClientSeo } from './config/seo';
import { AuthProvider } from './context/AuthContext';
import { ProductItem } from './types';

const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const IndividualSolutionsPage = lazy(() =>
  import('./pages/IndividualSolutionsPage').then((m) => ({
    default: m.IndividualSolutionsPage,
  })),
);
const ContactsPage = lazy(() =>
  import('./pages/ContactsPage').then((m) => ({ default: m.ContactsPage })),
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  })),
);
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
);
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((m) => ({ default: m.TermsPage })),
);
const ColorConceptsPage = lazy(() =>
  import('./pages/ColorConceptsPage').then((m) => ({
    default: m.ColorConceptsPage,
  })),
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((m) => ({
    default: m.ResetPasswordPage,
  })),
);
const CabinetPage = lazy(() =>
  import('./pages/CabinetPage').then((m) => ({ default: m.CabinetPage })),
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function getCurrentRoute() {
  const path = window.location.pathname || '/';
  const search = window.location.search || '';
  const hash = window.location.hash || '';
  return `${path}${search}${hash}`;
}

function RouteLoadingFallback() {
  return (
    <div
      className="min-h-[60vh] flex items-center justify-center bg-[#F3F4F1] text-[#4B544F]"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3">
        <span
          className="inline-block w-2.5 h-2.5 bg-[#197A59] animate-pulse"
          aria-hidden="true"
        />
        <span className="font-mono text-xs font-medium tracking-wide">
          Загрузка раздела…
        </span>
      </div>
    </div>
  );
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<string>(getCurrentRoute);

  const [routeWithoutHash, hashFragment = ''] = currentRoute.split('#');
  const [cleanPath, queryString = ''] = routeWithoutHash.split('?');
  const normalizedPath =
    cleanPath && cleanPath.length > 1 ? cleanPath.replace(/\/+$/, '') : cleanPath || '/';
  const searchParams = new URLSearchParams(queryString);
  const preselectedProductId = searchParams.get('product') || undefined;
  const resetToken = searchParams.get('token') || undefined;

  // Handle browser back and forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(getCurrentRoute());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Update document title, meta tags, canonical link, and Schema.org JSON-LD per route
  useEffect(() => {
    applyClientSeo(normalizedPath);
  }, [normalizedPath]);

  // Smoothly scroll to target anchor when route includes a hash fragment (works with lazy chunks)
  useEffect(() => {
    if (!hashFragment) return;
    let cancelled = false;
    let attempts = 0;

    const tryScroll = () => {
      if (cancelled) return;
      const target = document.getElementById(hashFragment);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      attempts += 1;
      if (attempts < 25) {
        window.setTimeout(tryScroll, 40);
      }
    };

    tryScroll();
    return () => {
      cancelled = true;
    };
  }, [normalizedPath, hashFragment]);

  const navigate = (path: string) => {
    const currentFull = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (currentFull !== path) {
      window.history.pushState(null, '', path);
    }
    setCurrentRoute(path);
    if (!path.includes('#')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenProduct = (product: ProductItem) => {
    if (product.slug) {
      navigate(product.slug);
    }
  };

  const renderCurrentView = () => {
    if (normalizedPath.startsWith('/products/')) {
      const slugId = normalizedPath.replace('/products/', '');
      const product = PRODUCTS.find((p) => p.id === slugId && !p.isCustom);
      if (product) {
        return <ProductDetailPage product={product} onNavigate={navigate} />;
      }
      return <NotFoundPage requestedPath={normalizedPath} onNavigate={navigate} />;
    }

    switch (normalizedPath) {
      case '/products':
        return (
          <ProductsPage
            onSelectProduct={handleOpenProduct}
            onNavigate={navigate}
          />
        );
      case '/about':
        return <AboutPage onNavigate={navigate} />;
      case '/individual-solutions':
        return <IndividualSolutionsPage onNavigate={navigate} />;
      case '/contacts':
        return (
          <ContactsPage
            onNavigate={navigate}
            preselectedProductId={preselectedProductId}
          />
        );
      case '/privacy':
        return <PrivacyPage onNavigate={navigate} />;
      case '/terms':
        return <TermsPage onNavigate={navigate} />;
      case '/color-concepts':
        return (
          <ColorConceptsPage
            onNavigate={navigate}
            onOpenProduct={handleOpenProduct}
          />
        );
      case '/login':
        return <LoginPage onNavigate={navigate} />;
      case '/forgot-password':
        return <ForgotPasswordPage onNavigate={navigate} />;
      case '/reset-password':
        return <ResetPasswordPage onNavigate={navigate} token={resetToken} />;
      case '/cabinet':
        return <CabinetPage onNavigate={navigate} />;
      case '/admin':
        return <AdminPage onNavigate={navigate} />;
      case '/':
      case '/home':
        return (
          <HomePage
            onNavigate={navigate}
            onOpenProduct={handleOpenProduct}
          />
        );
      default:
        return <NotFoundPage requestedPath={normalizedPath} onNavigate={navigate} />;
    }
  };

  return (
    <AuthProvider>
      <div className="min-h-screen overflow-x-clip flex flex-col bg-[#F3F4F1] text-[#202623] selection:bg-[#197A59]/20 selection:text-[#202623]">
        <Header currentPath={normalizedPath} onNavigate={navigate} />
        <main className="flex-1 min-w-0">
          <Suspense fallback={<RouteLoadingFallback />}>
            {renderCurrentView()}
          </Suspense>
        </main>
        <Footer onNavigate={navigate} />
      </div>
    </AuthProvider>
  );
}

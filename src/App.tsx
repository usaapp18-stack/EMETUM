import { useState, useEffect, lazy, Suspense } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { PRODUCTS } from './data/products';
import { applyClientSeo } from './config/seo';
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
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function getCurrentRoute() {
  const path = window.location.pathname || '/';
  const search = window.location.search || '';
  return `${path}${search}`;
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

  const [cleanPath, queryString = ''] = currentRoute.split('?');
  const normalizedPath =
    cleanPath && cleanPath.length > 1 ? cleanPath.replace(/\/+$/, '') : cleanPath || '/';
  const searchParams = new URLSearchParams(queryString);
  const preselectedProductId = searchParams.get('product') || undefined;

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

  const navigate = (path: string) => {
    const currentFull = `${window.location.pathname}${window.location.search}`;
    if (currentFull !== path) {
      window.history.pushState(null, '', path);
    }
    setCurrentRoute(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    <div className="min-h-screen overflow-x-clip flex flex-col bg-[#F3F4F1] text-[#202623] selection:bg-[#197A59]/20 selection:text-[#202623]">
      <Header currentPath={normalizedPath} onNavigate={navigate} />
      <main className="flex-1 min-w-0">
        <Suspense fallback={<RouteLoadingFallback />}>
          {renderCurrentView()}
        </Suspense>
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
}

import { COMPANY_INFO } from './company';
import { EMETUM_FAQ_ITEMS } from '../data/faq';
import { PRODUCTS } from '../data/products';

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export interface RouteSeoData {
  canonicalPath: string;
  title: string;
  description: string;
  robots: string;
  ogType: 'website';
  breadcrumbs: BreadcrumbEntry[];
  fallbackH1: string;
  fallbackLead: string;
  fallbackDetails?: string[];
}

export const PRERENDER_ROUTES: string[] = [
  '/',
  '/products',
  '/products/kselipro-system',
  '/products/pvz-checkin-web',
  '/products/carpetlab',
  '/products/skladin',
  '/about',
  '/individual-solutions',
  '/contacts',
  '/privacy',
  '/terms',
  '/color-concepts',
];

export function normalizeSeoPath(rawPath: string): string {
  const clean = (rawPath || '/').split('?')[0].split('#')[0];
  if (!clean || clean === '/home') return '/';
  const trimmed = clean.replace(/\/+$/, '');
  return trimmed || '/';
}

export function getRouteSeo(rawPath: string): RouteSeoData {
  const path = normalizeSeoPath(rawPath);

  if (path.startsWith('/products/')) {
    const slugId = path.replace('/products/', '');
    const product = PRODUCTS.find((item) => item.id === slugId && !item.isCustom);
    if (product) {
      const seoTitles: Record<string, string> = {
        'kselipro-system': 'KSELIPRO SYSTEM — расчёт прибыли и цен на WB и Ozon | EMETUM',
        'pvz-checkin-web': 'PVZ Checkin Web — контроль смен, кассы и точек ПВЗ | EMETUM',
        carpetlab: 'CarpetLAB — система оптимизации раскроя рулонов и ковров | EMETUM',
        skladin: 'SKLADIN — учёт смен склада, QR/GPS-проходная и расчёт ФОТ | EMETUM',
      };
      const seoDescriptions: Record<string, string> = {
        'kselipro-system':
          'Веб-сервис KSELIPRO SYSTEM от EMETUM: расчёт чистой прибыли на маркетплейсах Wildberries и Ozon, контроль комиссий, логистики, возвратов и выгодной цены.',
        'pvz-checkin-web':
          'Онлайн-система PVZ Checkin Web для владельцев сетей пунктов выдачи: контроль открытия смен сотрудников, сверка кассы и сводка по точкам.',
        carpetlab:
          'Расчётный веб-сервис CarpetLAB для производств и складов рулонных покрытий: точная схема раскроя, минимальный остаток и экономия дорогого материала.',
        skladin:
          'B2B-система SKLADIN от EMETUM: учёт смен персонала склада через QR-проходную и GPS, графики, биржа подмен, расчёт зарплаты (ФОТ) и выгрузка в Excel и PDF.',
      };

      return {
        canonicalPath: `/products/${product.id}`,
        title: seoTitles[product.id] || `${product.name} — ${product.category} | EMETUM`,
        description:
          seoDescriptions[product.id] ||
          `${product.name}: ${product.shortDescription} ${product.detailText}`.slice(0, 160),
        robots: 'index, follow',
        ogType: 'website',
        breadcrumbs: [
          { name: 'Главная', path: '/' },
          { name: 'Продукты', path: '/products' },
          { name: product.name, path: `/products/${product.id}` },
        ],
        fallbackH1: `${product.name} — ${product.category}`,
        fallbackLead: product.detailText,
        fallbackDetails: [
          product.audience,
          product.outcome,
          ...(product.confirmedFeatures ?? []),
        ].filter((item): item is string => Boolean(item)),
      };
    }
  }

  switch (path) {
    case '/products':
      return {
        canonicalPath: '/products',
        title: 'Продукты и решения для бизнеса — EMETUM',
        description:
          'Веб-сервисы и разработка Telegram-ботов под разные виды бизнеса и требования: KSELIPRO SYSTEM, PVZ Checkin Web, CarpetLAB, SKLADIN и индивидуальные системы учёта.',
        robots: 'index, follow',
        ogType: 'website',
        breadcrumbs: [
          { name: 'Главная', path: '/' },
          { name: 'Продукты', path: '/products' },
        ],
        fallbackH1: 'Продукты и решения для бизнеса',
        fallbackLead:
          'Готовые веб-сервисы из собственной практики, разработка чат-ботов в Telegram под любые требования и индивидуальные системы учёта под задачи компании.',
        fallbackDetails: [
          ...PRODUCTS.map((item) => `${item.name} — ${item.shortDescription}`),
          'Чат-боты в Telegram — разработка клиентских и внутренних ботов, Mini Apps и интеграций с 1С, CRM и складом под любые требования бизнеса.',
        ],
      };

    case '/about':
      return {
        canonicalPath: '/about',
        title: 'О компании EMETUM — опыт разработки бизнес-IT систем с 2006 года',
        description:
          'Группа бизнес-IT специалистов EMETUM: с 2006 года создавали учётные системы под собственный бизнес, с 2026 — открыты партнёрам. Работа по договору и NDA.',
        robots: 'index, follow',
        ogType: 'website',
        breadcrumbs: [
          { name: 'Главная', path: '/' },
          { name: 'О компании', path: '/about' },
        ],
        fallbackH1: 'О компании EMETUM — от идеи до реализации',
        fallbackLead:
          'С 2006 года команда EMETUM проектировала расчётные и учётные программы для собственных бизнес-процессов. В 2026 году накопленный опыт открыт партнёрам.',
      };

    case '/individual-solutions':
      return {
        canonicalPath: '/individual-solutions',
        title: 'Индивидуальные бизнес-системы под заказ — от идеи до реализации | EMETUM',
        description:
          'Проектирование систем управленческого учёта, финансов, логистики, производства и аналитики на индивидуальных условиях без шаблонных тарифов.',
        robots: 'index, follow',
        ogType: 'website',
        breadcrumbs: [
          { name: 'Главная', path: '/' },
          { name: 'Индивидуальные решения', path: '/individual-solutions' },
        ],
        fallbackH1: 'Индивидуальные решения для бизнеса под заказ',
        fallbackLead:
          'От идеи до реализации: закрытые расчётные сервисы, системы учёта, контроля смен, производства и логистики строго под правила вашей компании.',
        fallbackDetails: EMETUM_FAQ_ITEMS.map((item) => `${item.question} ${item.answer}`),
      };

    case '/contacts':
      return {
        canonicalPath: '/contacts',
        title: 'Контакты и обсуждение задачи — EMETUM',
        description:
          'Прямые контакты команды EMETUM: почта и Telegram для связи. Запрос демо готовых систем или расчёт индивидуального проекта.',
        robots: 'index, follow',
        ogType: 'website',
        breadcrumbs: [
          { name: 'Главная', path: '/' },
          { name: 'Контакты', path: '/contacts' },
        ],
        fallbackH1: 'Контакты и обсуждение задачи',
        fallbackLead:
          'Запросите демонстрацию готового продукта или коротко опишите задачу для индивидуального расчёта.',
        fallbackDetails: [
          `Почта: ${COMPANY_INFO.email}`,
          `Telegram: ${COMPANY_INFO.telegramHandle}`,
          ...(COMPANY_INFO.whatsappUrl
            ? [`WhatsApp: ${COMPANY_INFO.whatsappNumber} (${COMPANY_INFO.whatsappNote})`]
            : []),
          COMPANY_INFO.legalSummary,
        ],
      };

    case '/privacy':
      return {
        canonicalPath: '/privacy',
        title: 'Политика конфиденциальности — EMETUM',
        description:
          'Порядок сбора, хранения и защиты контактных данных, передаваемых через формы на сайте компании EMETUM.',
        robots: 'index, follow',
        ogType: 'website',
        breadcrumbs: [
          { name: 'Главная', path: '/' },
          { name: 'Политика конфиденциальности', path: '/privacy' },
        ],
        fallbackH1: 'Политика конфиденциальности EMETUM',
        fallbackLead: 'Порядок обработки и защиты контактных данных на сайте компании EMETUM.',
      };

    case '/terms':
      return {
        canonicalPath: '/terms',
        title: 'Условия использования — EMETUM',
        description:
          'Правила использования материалов сайта и веб-сервисов компании EMETUM.',
        robots: 'index, follow',
        ogType: 'website',
        breadcrumbs: [
          { name: 'Главная', path: '/' },
          { name: 'Условия использования', path: '/terms' },
        ],
        fallbackH1: 'Условия использования сайта и сервисов EMETUM',
        fallbackLead: 'Общие условия использования сайта и программных продуктов компании EMETUM.',
      };

    case '/color-concepts':
      return {
        canonicalPath: '/color-concepts',
        title: 'Сравнение цветовых вариантов главной страницы — EMETUM',
        description: 'Служебная страница сравнения трёх цветовых концепций главной страницы EMETUM.',
        robots: 'noindex, nofollow',
        ogType: 'website',
        breadcrumbs: [{ name: 'Главная', path: '/' }],
        fallbackH1: 'Выбор цветовой политики EMETUM',
        fallbackLead: 'Служебный раздел сравнения цветовых вариантов главной страницы.',
      };

    case '/login':
      return {
        canonicalPath: '/login',
        title: 'Вход в личный кабинет — EMETUM',
        description: 'Вход в личный кабинет клиента и панель управления проектами EMETUM.',
        robots: 'noindex, nofollow',
        ogType: 'website',
        breadcrumbs: [
          { name: 'Главная', path: '/' },
          { name: 'Вход', path: '/login' },
        ],
        fallbackH1: 'Вход в кабинет EMETUM',
        fallbackLead: 'Авторизация клиентов и команды проекта EMETUM.',
      };

    case '/forgot-password':
      return {
        canonicalPath: '/forgot-password',
        title: 'Восстановление пароля — EMETUM',
        description: 'Запрос ссылки на восстановление пароля от личного кабинета EMETUM.',
        robots: 'noindex, nofollow',
        ogType: 'website',
        breadcrumbs: [
          { name: 'Главная', path: '/' },
          { name: 'Восстановление пароля', path: '/forgot-password' },
        ],
        fallbackH1: 'Восстановление пароля',
        fallbackLead: 'Восстановление доступа к личному кабинету EMETUM по email.',
      };

    case '/reset-password':
      return {
        canonicalPath: '/reset-password',
        title: 'Установка нового пароля — EMETUM',
        description: 'Установка нового постоянного пароля для личного кабинета EMETUM.',
        robots: 'noindex, nofollow',
        ogType: 'website',
        breadcrumbs: [
          { name: 'Главная', path: '/' },
          { name: 'Новый пароль', path: '/reset-password' },
        ],
        fallbackH1: 'Установка нового пароля',
        fallbackLead: 'Задайте новый постоянный пароль для доступа к кабинету EMETUM.',
      };

    case '/cabinet':
      return {
        canonicalPath: '/cabinet',
        title: 'Личный кабинет клиента — EMETUM',
        description: 'Личный кабинет клиента EMETUM: заявки, переписка и ход реализации проектов.',
        robots: 'noindex, nofollow',
        ogType: 'website',
        breadcrumbs: [
          { name: 'Главная', path: '/' },
          { name: 'Личный кабинет', path: '/cabinet' },
        ],
        fallbackH1: 'Личный кабинет клиента EMETUM',
        fallbackLead: 'Закрытый раздел для отслеживания заявок и реализации проектов.',
      };

    case '/admin':
      return {
        canonicalPath: '/admin',
        title: 'Кабинет собственника — EMETUM',
        description: 'Административный кабинет собственника проекта EMETUM.',
        robots: 'noindex, nofollow',
        ogType: 'website',
        breadcrumbs: [
          { name: 'Главная', path: '/' },
          { name: 'Кабинет собственника', path: '/admin' },
        ],
        fallbackH1: 'Кабинет собственника EMETUM',
        fallbackLead: 'Закрытый раздел управления заявками и проектами EMETUM.',
      };

    case '/':
    case '/home':
      return {
        canonicalPath: '/',
        title: 'EMETUM — Разработка бизнес-систем и программ учёта с 2006 года',
        description:
          'От идеи до реализации — это EMETUM. Проектируем веб-сервисы, системы учёта, раскроя и аналитики под задачи бизнеса. Опыт с 2006 года, индивидуальные условия.',
        robots: 'index, follow',
        ogType: 'website',
        breadcrumbs: [{ name: 'Главная', path: '/' }],
        fallbackH1: 'Сложные процессы. Понятные решения для бизнеса',
        fallbackLead:
          'Группа бизнес-IT специалистов EMETUM: с 2006 года создаём системы учёта, финансов, производства и аналитики, которым бизнес доверяет деньги и ежедневную работу.',
        fallbackDetails: [
          'KSELIPRO SYSTEM — экономика и чистая прибыль на маркетплейсах',
          'PVZ Checkin Web — контроль смен, кассы и сети ПВЗ',
          'CarpetLAB — оптимизация раскроя рулонов с минимальным остатком',
          'SKLADIN — учёт складских смен через QR/GPS, графики и расчёт ФОТ',
          'Индивидуальные решения — разработка систем под логику компании от идеи до реализации',
        ],
      };

    default:
      return {
        canonicalPath: path,
        title: 'Страница не найдена (404) — EMETUM',
        description: 'Запрошенная страница не найдена на сайте компании EMETUM.',
        robots: 'noindex, nofollow',
        ogType: 'website',
        breadcrumbs: [{ name: 'Главная', path: '/' }],
        fallbackH1: 'Страница не найдена',
        fallbackLead: 'Перейдите на главную страницу или откройте каталог продуктов EMETUM.',
      };
  }
}

export function buildJsonLdGraph(rawPath: string, rawOrigin: string): Record<string, unknown> {
  const origin = (rawOrigin || COMPANY_INFO.siteUrl).replace(/\/+$/, '');
  const seo = getRouteSeo(rawPath);
  const canonicalUrl = `${origin}${seo.canonicalPath}`;
  const organizationId = `${origin}/#organization`;

  const sameAs: string[] = [COMPANY_INFO.telegramUrl];
  if (COMPANY_INFO.whatsappUrl) {
    sameAs.push(COMPANY_INFO.whatsappUrl);
  }

  const organizationNode: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': organizationId,
    name: COMPANY_INFO.brand,
    url: `${origin}/`,
    logo: `${origin}/favicon.svg`,
    foundingDate: '2006',
    slogan: COMPANY_INFO.tagline,
    description:
      'Группа бизнес-IT специалистов EMETUM. Проектирование и разработка веб-сервисов, систем финансового и управленческого учёта, раскроя и операционного контроля для бизнеса.',
    email: COMPANY_INFO.email,
    sameAs,
    areaServed: ['RU', 'KZ', 'BY'],
  };

  const graph: Record<string, unknown>[] = [organizationNode];

  if (seo.canonicalPath === '/') {
    graph.push({
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      url: `${origin}/`,
      name: COMPANY_INFO.brand,
      description: seo.description,
      inLanguage: 'ru-RU',
      publisher: { '@id': organizationId },
    });
  }

  if (seo.breadcrumbs.length > 1) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: seo.breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: `${origin}${crumb.path}`,
      })),
    });
  }

  if (seo.canonicalPath.startsWith('/products/')) {
    const slugId = seo.canonicalPath.replace('/products/', '');
    const product = PRODUCTS.find((item) => item.id === slugId && !item.isCustom);
    if (product) {
      graph.push({
        '@type': 'SoftwareApplication',
        '@id': `${canonicalUrl}#software`,
        name: product.name,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        inLanguage: 'ru-RU',
        url: canonicalUrl,
        description: product.detailText,
        featureList: product.confirmedFeatures,
        provider: { '@id': organizationId },
        creator: { '@id': organizationId },
      });
    }
  }

  if (seo.canonicalPath === '/individual-solutions') {
    graph.push({
      '@type': 'Service',
      '@id': `${canonicalUrl}#service`,
      name: 'Разработка индивидуальных бизнес-систем и сервисов учёта под заказ',
      serviceType: 'Проектирование и разработка корпоративных веб-сервисов и систем учёта',
      url: canonicalUrl,
      description: seo.description,
      provider: { '@id': organizationId },
      areaServed: ['RU', 'KZ', 'BY'],
    });

    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: EMETUM_FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string,
) {
  let tag = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function applyClientSeo(rawPath: string): void {
  if (typeof document === 'undefined') return;

  const seo = getRouteSeo(rawPath);
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin.replace(/\/+$/, '')
      : COMPANY_INFO.siteUrl;
  const canonicalUrl = `${origin}${seo.canonicalPath}`;
  const ogImageUrl = `${origin}/og-image.png`;

  document.title = seo.title;

  upsertMetaTag('meta[name="description"]', 'name', 'description', seo.description);
  upsertMetaTag('meta[name="robots"]', 'name', 'robots', seo.robots);
  upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', seo.title);
  upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', seo.description);
  upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
  upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
  upsertMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);
  upsertMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);

  let canonicalLink = document.head.querySelector(
    'link[rel="canonical"]',
  ) as HTMLLinkElement | null;
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', canonicalUrl);

  const jsonLdScriptId = 'emetum-jsonld';
  let scriptEl = document.getElementById(jsonLdScriptId) as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = jsonLdScriptId;
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(buildJsonLdGraph(seo.canonicalPath, origin));
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function replaceOrInsertHeadTag(
  html: string,
  regex: RegExp,
  replacement: string,
): string {
  if (regex.test(html)) {
    return html.replace(regex, replacement);
  }
  return html.replace('</head>', `    ${replacement}\n  </head>`);
}

export function buildPrerenderedHtml(
  baseHtml: string,
  rawPath: string,
  siteUrl: string = COMPANY_INFO.siteUrl,
): string {
  const origin = siteUrl.replace(/\/+$/, '');
  const seo = getRouteSeo(rawPath);
  const canonicalUrl = `${origin}${seo.canonicalPath}`;
  const ogImageUrl = `${origin}/og-image.png`;
  const jsonLd = JSON.stringify(buildJsonLdGraph(seo.canonicalPath, origin)).replace(
    /<\//g,
    '<\\/',
  );

  let html = baseHtml;

  html = replaceOrInsertHeadTag(
    html,
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtmlText(seo.title)}</title>`,
  );
  html = replaceOrInsertHeadTag(
    html,
    /<meta\s+name="description"[^>]*>/i,
    `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`,
  );
  html = replaceOrInsertHeadTag(
    html,
    /<meta\s+name="robots"[^>]*>/i,
    `<meta name="robots" content="${escapeHtmlAttr(seo.robots)}" />`,
  );
  html = replaceOrInsertHeadTag(
    html,
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
  );
  html = replaceOrInsertHeadTag(
    html,
    /<meta\s+property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`,
  );
  html = replaceOrInsertHeadTag(
    html,
    /<meta\s+property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`,
  );
  html = replaceOrInsertHeadTag(
    html,
    /<meta\s+property="og:url"[^>]*>/i,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
  );
  html = replaceOrInsertHeadTag(
    html,
    /<meta\s+property="og:image"[^>]*>/i,
    `<meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
  );
  html = replaceOrInsertHeadTag(
    html,
    /<meta\s+name="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`,
  );
  html = replaceOrInsertHeadTag(
    html,
    /<meta\s+name="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`,
  );
  html = replaceOrInsertHeadTag(
    html,
    /<meta\s+name="twitter:image"[^>]*>/i,
    `<meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
  );
  html = replaceOrInsertHeadTag(
    html,
    /<script\s+id="emetum-jsonld"[^>]*>[\s\S]*?<\/script>/i,
    `<script id="emetum-jsonld" type="application/ld+json">${jsonLd}</script>`,
  );

  const detailsHtml =
    seo.fallbackDetails && seo.fallbackDetails.length > 0
      ? `<ul>${seo.fallbackDetails.map((line) => `<li>${escapeHtmlText(line)}</li>`).join('')}</ul>`
      : '';

  const fallbackBody = [
    '<main data-seo-prerender="true">',
    `<h1>${escapeHtmlText(seo.fallbackH1)}</h1>`,
    `<p>${escapeHtmlText(seo.fallbackLead)}</p>`,
    detailsHtml,
    '<nav aria-label="Навигация EMETUM">',
    '<a href="/">Главная</a> ',
    '<a href="/products">Продукты</a> ',
    '<a href="/about">О компании</a> ',
    '<a href="/individual-solutions">Индивидуальные решения</a> ',
    '<a href="/contacts">Контакты</a>',
    '</nav>',
    '</main>',
  ].join('');

  html = html.replace(/<div id="root"><\/div>/i, `<div id="root">${fallbackBody}</div>`);

  return html;
}

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'store-data');
fs.mkdirSync(outDir, { recursive: true });

const categories = [
  {
    slug: 'ecommerce-scripts',
    nameEn: 'E-Commerce & Marketplaces',
    nameAr: 'سكربتات التجارة الإلكترونية والأسواق',
    taglineEn: 'Multi-vendor stores, headless commerce engines, B2B portals & digital storefronts',
    taglineAr: 'متاجر متعددة البائعين، محركات تجارة إلكترونية، بوابات جملة ومتاجر منتجات رقمية',
    accent: '#6366F1',
    icon: 'store'
  },
  {
    slug: 'saas-dashboards',
    nameEn: 'SaaS & Admin Dashboards',
    nameAr: 'سكربتات SaaS ولوحات التحكم',
    taglineEn: 'Multi-tenant SaaS boilerplates, CRM pipelines, ERP inventory & analytics suites',
    taglineAr: 'قوالب SaaS متعددة المستأجرين، أنظمة CRM، إدارة المخزون ولوحات التحليلات',
    accent: '#22D3EE',
    icon: 'layers'
  },
  {
    slug: 'booking-lms-portals',
    nameEn: 'Booking, LMS & Service Portals',
    nameAr: 'سكربتات الحجوزات والتعليم والخدمات',
    taglineEn: 'Online academies, clinic scheduling, hotel booking, real estate & job boards',
    taglineAr: 'أكاديميات تعليمية، حجز العيادات والفنادق، بوابات العقارات ومنصات التوظيف',
    accent: '#10B981',
    icon: 'calendar'
  },
  {
    slug: 'corporate-landing-kits',
    nameEn: 'Corporate, Portfolio & Landing Kits',
    nameAr: 'مواقع الشركات والمعارض وصفحات الهبوط',
    taglineEn: 'High-converting startup landing pages, agency portfolios, docs & enterprise sites',
    taglineAr: 'صفحات هبوط للشركات الناشئة، معارض الوكالات الإبداعية، بوابات التوثيق ومواقع المؤسسات',
    accent: '#A855F7',
    icon: 'sparkles'
  }
];

const rawProducts = [
  // ================= 1. E-COMMERCE & MARKETPLACES (15) =================
  {
    sku: 'CV-EC-001', category: 'ecommerce-scripts', featured: true, isNew: true, price: 189, oldPrice: 229, version: 'v4.2', accent: '#6366F1', layoutStyle: 'marketplace-grid',
    name: 'CartPulse Pro — Multi-Vendor Marketplace',
    nameAr: 'CartPulse Pro — سوق متعدد البائعين متكامل',
    stack: ['Next.js 15', 'TypeScript', 'PostgreSQL', 'Stripe Connect'],
    license: 'Extended Commercial',
    shortEn: 'Full-featured multi-vendor marketplace script with vendor onboarding, split payouts, commission tiers, and real-time order tracking.',
    shortAr: 'سكربت سوق إلكتروني متعدد البائعين مع لوحة للتجار، وتوزيع تلقائي للعمولات، وتتبع مباشر للطلبات.',
    featuresEn: ['Automated Stripe Connect split payouts', 'Vendor storefronts with custom slugs & analytics', 'Commission rules per category & tier', 'Faceted Elasticsearch-ready catalog filtering', 'Full RTL/LTR bilingual storefront & checkout'],
    featuresAr: ['توزيع تلقائي للأرباح والعمولات بين التجار', 'متاجر فرعية مستقلة لكل بائع مع إحصائيات', 'قواعد عمولة مرنة حسب التصنيف أو الباقة', 'تصفية وبحث متقدم وفوري للمنتجات', 'دعم كامل للغتين العربية والإنجليزية واتجاه RTL']
  },
  {
    sku: 'CV-EC-002', category: 'ecommerce-scripts', featured: true, isNew: false, price: 129, oldPrice: 159, version: 'v3.6', accent: '#EC4899', layoutStyle: 'editorial-store',
    name: 'AtelierOS — Luxury Fashion Headless Store',
    nameAr: 'AtelierOS — متجر أزياء فاخر بتقنية Headless',
    stack: ['React 19', 'Node.js', 'Tailwind CSS', 'Prisma'],
    license: 'Standard Commercial',
    shortEn: 'Editorial headless commerce storefront built for apparel and luxury brands with lookbooks, size guides, and instant cart drawer.',
    shortAr: 'واجهة متجر أزياء عصرية سريعة مع كتالوجات إطلالات، ودليل مقاسات ذكي، وسلة جانبية فورية.',
    featuresEn: ['Interactive shoppable lookbook galleries', 'Dynamic variant swatches & stock Matrix', 'Slide-over cart with free-shipping progress bar', 'SEO-optimized SSR product & collection pages', 'Built-in gift cards and promo code engine'],
    featuresAr: ['معارض إطلالات تفاعلية قابلة للشراء المباشر', 'مصفوفة مقاسات وألوان متقدمة مع المخزون', 'سلة جانبية فورية مع شريط الشحن المجاني', 'صفحات محسّنة لمحركات البحث بسرعة فائقة', 'نظام بطاقات هدايا وكوبونات خصم مدمج']
  },
  {
    sku: 'CV-EC-003', category: 'ecommerce-scripts', featured: false, isNew: true, price: 149, oldPrice: null, version: 'v3.1', accent: '#10B981', layoutStyle: 'delivery-store',
    name: 'FreshFleet — Hyperlocal Grocery & Delivery',
    nameAr: 'FreshFleet — منصة البقالة والتوصيل السريع',
    stack: ['Laravel 12', 'Livewire 3', 'MySQL', 'Tailwind CSS'],
    license: 'Extended Commercial',
    shortEn: 'On-demand grocery and supermarket delivery script featuring delivery zones, slot scheduling, live driver assignment, and recurring baskets.',
    shortAr: 'سكربت توصيل سوبرماركت وبقالة مع تقسيم المناطق الجغرافية وجدولة مواعيد التوصيل وتتبع السائقين.',
    featuresEn: ['Polygon delivery zone & fee calculator', 'Scheduled time-slot checkout & express mode', 'Driver dispatch panel & live status updates', 'One-click weekly basket reorder for customers', 'Barcode inventory sync & low-stock alerts'],
    featuresAr: ['حاسبة مناطق ورسوم التوصيل حسب الحي', 'جدولة أوقات التوصيل أو الطلب السريع', 'لوحة توزيع السائقين وتحديث حالة الطلب', 'إعادة طلب السلة الأسبوعية بنقرة واحدة', 'مزامنة المخزون وتنبيهات قرب النفاد']
  },
  {
    sku: 'CV-EC-004', category: 'ecommerce-scripts', featured: false, isNew: false, price: 219, oldPrice: 259, version: 'v2.9', accent: '#3B82F6', layoutStyle: 'b2b-portal',
    name: 'TradeGrid B2B — Wholesale Ordering Portal',
    nameAr: 'TradeGrid B2B — بوابة البيع بالجملة للشركات',
    stack: ['ASP.NET Core 10', 'EF Core', 'SQL Server', 'HTMX'],
    license: 'Agency Unlimited',
    shortEn: 'Enterprise B2B wholesale portal with tiered volume pricing, RFQ quotes, net-30 credit limits, CSV quick-order pad, and multi-buyer company accounts.',
    shortAr: 'بوابة جملة للشركات تدعم تسعير الكميات، وطلبات عروض الأسعار RFQ، والحدود الائتمانية وطلبات CSV السريعة.',
    featuresEn: ['Customer-group tiered volume price breaks', 'Request-for-Quote (RFQ) negotiation workflow', 'CSV / SKU bulk order upload pad', 'Company sub-accounts with approval limits', 'Automated PDF proforma & tax invoices'],
    featuresAr: ['تسعير متدرج حسب الكمية وفئة العميل', 'دورة كاملة لطلبات عروض الأسعار والتفاوض', 'رفع طلبات الجملة السريعة عبر ملفات CSV', 'حسابات فرعية للشركات بصلاحيات اعتماد', 'إصدار تلقائي لفواتير PDF الضريبية']
  },
  {
    sku: 'CV-EC-005', category: 'ecommerce-scripts', featured: false, isNew: false, price: 109, oldPrice: null, version: 'v2.4', accent: '#F59E0B', layoutStyle: 'subscription-box',
    name: 'BoxCycle — Subscription Box Commerce Engine',
    nameAr: 'BoxCycle — محرك متاجر صناديق الاشتراك الشهري',
    stack: ['Next.js 15', 'Node.js', 'PostgreSQL', 'Stripe Billing'],
    license: 'Standard Commercial',
    shortEn: 'Recurring subscription box storefront with build-your-own-box wizard, pause/skip cycle controls, dunning recovery emails, and churn metrics.',
    shortAr: 'سكربت متاجر الاشتراكات الدورية مع معالج تخصيص الصندوق وإمكانية إيقاف أو تخطي الدورة الشهرية.',
    featuresEn: ['Interactive 4-step box customization wizard', 'Customer self-service pause, skip & swap', 'Automated failed-payment retry (dunning)', 'MRR, cohort retention & churn dashboard', 'Gift subscription vouchers with custom dates'],
    featuresAr: ['معالج تفاعلي لتخصيص محتوى الصندوق', 'إدارة ذاتية للاشتراك: إيقاف أو تخطي أو تبديل', 'إعادة محاولة الدفع التلقائية عند الفشل', 'لوحة تحليلات الإيراد الشهري والاحتفاظ بالعملاء', 'قسائم إهداء اشتراكات بتواريخ مخصصة']
  },
  {
    sku: 'CV-EC-006', category: 'ecommerce-scripts', featured: false, isNew: false, price: 139, oldPrice: 169, version: 'v3.0', accent: '#EF4444', layoutStyle: 'catalog-finder',
    name: 'TorqueParts — Auto Parts & Fitment Store',
    nameAr: 'TorqueParts — متجر قطع غيار السيارات بالبحث الذكي',
    stack: ['Laravel 12', 'Vue 3', 'MySQL', 'Meilisearch'],
    license: 'Extended Commercial',
    shortEn: 'Specialized automotive parts e-commerce platform with Year/Make/Model vehicle garage selector, OEM cross-referencing, and warehouse stock display.',
    shortAr: 'منصة متخصصة لبيع قطع غيار السيارات مع فلتر السنة والماركة والموديل ومطابقة أرقام OEM.',
    featuresEn: ['Year / Make / Model / Engine fitment bar', 'Saved customer "My Garage" vehicle profiles', 'OEM & aftermarket cross-reference search', 'Diagram hot-spot part breakdown viewer', 'Multi-warehouse shipping ETA calculation'],
    featuresAr: ['شريط مطابقة القطع حسب السنة والماركة والموديل', 'حفظ مركبات العميل في "مرآبي" للبحث السريع', 'بحث مطابق بأرقام القطع الأصلية والبديلة', 'عارض تفاعلي لمخططات وأجزاء المركبة', 'حساب زمن الشحن من عدة مستودعات']
  },
  {
    sku: 'CV-EC-007', category: 'ecommerce-scripts', featured: false, isNew: false, price: 119, oldPrice: null, version: 'v2.2', accent: '#D97706', layoutStyle: 'editorial-store',
    name: 'CaratVue — Jewelry & Watch Boutique Script',
    nameAr: 'CaratVue — متجر المجوهرات والساعات الفاخرة',
    stack: ['Nuxt 3', 'Vue 3', 'Tailwind CSS', 'PostgreSQL'],
    license: 'Standard Commercial',
    shortEn: 'High-trust boutique e-commerce kit with interactive 360° image spin viewer, metal/carat configurator, live gold price adjustments, and private appointment booking.',
    shortAr: 'سكربت متجر مجوهرات وساعات مع عرض 360 درجة، ومخصص للعيار والمعدن، وحجز معاينة خاصة.',
    featuresEn: ['Smooth 360-degree product spin viewer', 'Ring size, metal karat & engraving options', 'Live metal-weight dynamic pricing hook', 'Certificate of authenticity PDF generator', 'Showroom VIP viewing appointment widget'],
    featuresAr: ['عارض تفاعلي بزاوية 360 درجة للمنتج', 'اختيار المقاس والعيار والنقش المخصص', 'تحديث تلقائي للأسعار وفق وزن الذهب', 'إصدار شهادات أصالة رقمية بصيغة PDF', 'حجز مواعيد معاينة خاصة في المعرض']
  },
  {
    sku: 'CV-EC-008', category: 'ecommerce-scripts', featured: false, isNew: true, price: 169, oldPrice: 199, version: 'v3.3', accent: '#8B5CF6', layoutStyle: 'pod-studio',
    name: 'PrintLab Studio — Custom Merch & POD Store',
    nameAr: 'PrintLab Studio — متجر الطباعة حسب الطلب وتصميم المنتجات',
    stack: ['React 19', 'Fabric.js', 'Node.js', 'MongoDB'],
    license: 'Extended Commercial',
    shortEn: 'Print-on-demand storefront with an embedded HTML5 canvas product customizer for t-shirts, hoodies, mugs, and posters with print-ready PNG/SVG export.',
    shortAr: 'متجر طباعة حسب الطلب يضم أداة تصميم مباشرة للملابس والأكواب وتصدير ملفات جاهزة للطباعة.',
    featuresEn: ['Live drag-and-drop canvas mockup designer', 'Custom fonts, clipart & customer image upload', '300 DPI print-ready file export per order', 'Dynamic pricing by print area & color count', 'Bulk team/corporate merch quote calculator'],
    featuresAr: ['مصمم مباشر على المتصفح بالسحب والإفلات', 'رفع شعارات العميل والخطوط والرسومات', 'تصدير ملفات عالية الدقة 300 DPI جاهزة للطباعة', 'تسعير ديناميكي حسب مساحة وعدد ألوان الطباعة', 'حاسبة أسعار لطلبات الفرق والشركات']
  },
  {
    sku: 'CV-EC-009', category: 'ecommerce-scripts', featured: false, isNew: false, price: 89, oldPrice: null, version: 'v2.7', accent: '#06B6D4', layoutStyle: 'digital-store',
    name: 'KeyDrop — Digital Downloads & License Store',
    nameAr: 'KeyDrop — متجر المنتجات الرقمية ومفاتيح التفعيل',
    stack: ['ASP.NET Core 10', 'Razor Pages', 'SQL Server', 'Tailwind'],
    license: 'Standard Commercial',
    shortEn: 'Lightweight digital goods storefront for selling software keys, e-books, UI kits, and presets with encrypted download links and automatic license key generation.',
    shortAr: 'متجر سريع للمنتجات الرقمية والكتب والأكواد مع روابط تحميل مشفرة وتوليد تلقائي لمفاتيح الترخيص.',
    featuresEn: ['Cryptographic license key generation & API validation', 'Time-limited signed download URLs', 'Versioned changelog & update notifications', 'Zero-shipping instant checkout flow', 'Affiliate referral tracking & payout ledger'],
    featuresAr: ['توليد مفاتيح ترخيص مشفرة مع API للتحقق', 'روابط تحميل مؤقتة ومؤمّنة لكل عملية شراء', 'إدارة إصدارات الملفات وإشعارات التحديث', 'إتمام شراء فوري دون خطوات شحن', 'نظام تسويق بالعمولة وتتبع الأرباح']
  },
  {
    sku: 'CV-EC-010', category: 'ecommerce-scripts', featured: false, isNew: false, price: 99, oldPrice: 129, version: 'v2.5', accent: '#F97316', layoutStyle: 'marketplace-grid',
    name: 'FlashDrop — Daily Deals & Countdown Store',
    nameAr: 'FlashDrop — منصة العروض اليومية والخصومات الخاطفة',
    stack: ['Next.js 15', 'Redis', 'PostgreSQL', 'Tailwind CSS'],
    license: 'Standard Commercial',
    shortEn: 'High-concurrency flash sale and daily deals script with synchronized countdown timers, Redis stock reservation locks, and viral referral unlocks.',
    shortAr: 'سكربت متاجر العروض الخاطفة والصفقات اليومية مع مؤقتات متزامنة وحجز مخزون فوري بـ Redis.',
    featuresEn: ['Atomic Redis inventory locking to prevent overselling', 'Live countdown timers & deal progress meters', 'Drop waitlist SMS/email notification blasts', 'Tiered bundle upsells inside cart', 'Real-time conversion & drop velocity analytics'],
    featuresAr: ['حجز فوري للمخزون عبر Redis لمنع البيع الزائد', 'مؤقتات عد تنازلي ومؤشرات نفاد العرض', 'قوائم انتظار وإشعارات فورية لبدء العروض', 'عروض حزم ذكية لزيادة قيمة السلة', 'تحليلات مباشرة لسرعة البيع والتحويل']
  },
  {
    sku: 'CV-EC-011', category: 'ecommerce-scripts', featured: false, isNew: false, price: 115, oldPrice: null, version: 'v2.1', accent: '#14B8A6', layoutStyle: 'delivery-store',
    name: 'MediCart — Pharmacy & Wellness Storefront',
    nameAr: 'MediCart — متجر الصيدلية والمنتجات الصحية',
    stack: ['Laravel 12', 'Blade', 'Alpine.js', 'MySQL'],
    license: 'Standard Commercial',
    shortEn: 'Online pharmacy and healthcare retail script supporting prescription photo uploads, pharmacist approval workflow, active-ingredient search, and refill reminders.',
    shortAr: 'سكربت صيدلية إلكترونية يدعم رفع الوصفات الطبية، واعتماد الصيدلي، والبحث بالمادة الفعالة.',
    featuresEn: ['Encrypted prescription upload & pharmacist review queue', 'Search by active ingredient, symptom, or brand', 'Automated monthly medication refill reminders', 'Batch expiry tracking in warehouse admin', 'HSA/insurance receipt-ready PDF invoices'],
    featuresAr: ['رفع مشفر للوصفات الطبية ومراجعتها من الصيدلي', 'بحث بالمادة الفعالة أو الأعراض أو الشركة', 'تذكير تلقائي بإعادة صرف الأدوية الشهرية', 'تتبع تواريخ الصلاحية والتشغيلات في المخزون', 'فواتير PDF منظمة للتأمين الصحي']
  },
  {
    sku: 'CV-EC-012', category: 'ecommerce-scripts', featured: false, isNew: false, price: 135, oldPrice: 155, version: 'v3.2', accent: '#0EA5E9', layoutStyle: 'catalog-finder',
    name: 'VoltSpec — Electronics & Tech Compare Store',
    nameAr: 'VoltSpec — متجر الإلكترونيات والمقارنة التقنية',
    stack: ['React 19', 'ASP.NET Core 10', 'SQL Server', 'Redis'],
    license: 'Extended Commercial',
    shortEn: 'Consumer electronics storefront featuring side-by-side specification comparison matrices, warranty add-ons, PC/bundle builders, and verified buyer Q&A.',
    shortAr: 'متجر إلكترونيات وأجهزة تقنية بمصفوفة مقارنة للمواصفات، وبناء تجميعات، وإضافات الضمان الممتد.',
    featuresEn: ['Side-by-side technical spec diff table', 'Interactive PC & accessory compatibility builder', 'Extended warranty & protection plan add-ons', 'Structured product Q&A with verified badges', 'Instant price-drop alert subscriptions'],
    featuresAr: ['جدول مقارنة تفصيلي للفروقات التقنية', 'أداة بناء تجميعات الأجهزة مع فحص التوافق', 'خيارات الضمان الممتد وخطط الحماية', 'قسم أسئلة وأجوبة موثق من المشترين', 'تنبيهات فورية عند انخفاض سعر المنتج']
  },
  {
    sku: 'CV-EC-013', category: 'ecommerce-scripts', featured: false, isNew: false, price: 125, oldPrice: null, version: 'v2.3', accent: '#E11D48', layoutStyle: 'editorial-store',
    name: 'CraftLoom — Artisan & Handmade Marketplace',
    nameAr: 'CraftLoom — سوق المنتجات اليدوية والحرفيين',
    stack: ['Laravel 12', 'Vue 3', 'PostgreSQL', 'Stripe'],
    license: 'Standard Commercial',
    shortEn: 'Curated handmade and artisan marketplace where makers list custom-order crafts, showcase studio stories, and message buyers for bespoke personalization.',
    shortAr: 'سوق للحرفيين والمنتجات اليدوية يتيح عرض قصص الصناع وطلبات التخصيص والمراسلة المباشرة.',
    featuresEn: ['Maker profile stories & studio galleries', 'Custom personalization input fields per listing', 'Built-in buyer-to-artisan inbox messaging', 'Estimated craft production & dispatch timelines', 'Curated seasonal gift guides & wishlists'],
    featuresAr: ['صفحات تعريفية للحرفيين ومعارض أعمالهم', 'حقول تخصيص مرنة لكل منتج يدوي', 'نظام مراسلة مدمج بين المشتري والحرفي', 'عرض مدة التصنيع اليدوي والشحن المتوقع', 'أدلة هدايا موسمية وقوائم أمنيات']
  },
  {
    sku: 'CV-EC-014', category: 'ecommerce-scripts', featured: false, isNew: false, price: 145, oldPrice: null, version: 'v3.5', accent: '#EA580C', layoutStyle: 'delivery-store',
    name: 'BiteChain — Multi-Branch Restaurant Ordering',
    nameAr: 'BiteChain — نظام طلبات سلاسل المطاعم والفروع',
    stack: ['Next.js 15', 'Node.js', 'Socket.io', 'PostgreSQL'],
    license: 'Extended Commercial',
    shortEn: 'Commission-free direct ordering website for restaurant chains with branch detection, modifier combos, live kitchen display (KDS), and loyalty points.',
    shortAr: 'نظام طلب مباشر لسلاسل المطاعم بدون عمولات مع تحديد أقرب فرع، وشاشة المطبخ المباشرة، ونقاط الولاء.',
    featuresEn: ['Modifier groups, toppings & meal combo builder', 'Real-time Kitchen Display System (KDS) screen', 'QR table dine-in, pickup & delivery modes', 'Auto-routing orders to nearest open branch', 'Built-in loyalty points & referral rewards'],
    featuresAr: ['إضافات ووجبات مخصصة مع خيارات المكونات', 'شاشة مطبخ مباشرة KDS لتجهيز الطلبات', 'دعم الطلب للطاولة عبر QR والاستلام والتوصيل', 'توجيه تلقائي للطلب لأقرب فرع مفتوح', 'نظام نقاط ولاء ومكافآت للعملاء']
  },
  {
    sku: 'CV-EC-015', category: 'ecommerce-scripts', featured: false, isNew: true, price: 179, oldPrice: 210, version: 'v2.6', accent: '#7C3AED', layoutStyle: 'b2b-portal',
    name: 'BidStream — Live Online Auction Marketplace',
    nameAr: 'BidStream — منصة المزادات الإلكترونية المباشرة',
    stack: ['ASP.NET Core 10', 'SignalR', 'SQL Server', 'Tailwind CSS'],
    license: 'Extended Commercial',
    shortEn: 'Real-time auction and bidding marketplace powered by SignalR WebSockets with proxy auto-bidding, anti-sniping timer extensions, and escrow checkout.',
    shortAr: 'منصة مزادات فورية عبر SignalR تدعم المزايدة التلقائية وتمديد الوقت ضد القنص وإتمام الشراء.',
    featuresEn: ['Sub-second live bidding via SignalR WebSockets', 'Automatic proxy max-bid engine', 'Anti-sniping soft-close timer extensions', 'Bidder verification deposits & reserve prices', 'Instant winner invoice & checkout link'],
    featuresAr: ['مزايدة حية فورية عبر SignalR WebSockets', 'محرك مزايدة تلقائية حتى الحد الأقصى', 'تمديد تلقائي للوقت عند المزايدة في اللحظات الأخيرة', 'أسعار احتياطية وتأمين التحقق للمزايدين', 'إصدار فوري لفاتورة الفائز ورابط السداد']
  },

  // ================= 2. SAAS & ADMIN DASHBOARDS (15) =================
  {
    sku: 'CV-SA-001', category: 'saas-dashboards', featured: true, isNew: true, price: 199, oldPrice: 249, version: 'v4.0', accent: '#22D3EE', layoutStyle: 'saas-analytics',
    name: 'MetricForge — Multi-Tenant SaaS Starter Kit',
    nameAr: 'MetricForge — قالب SaaS متكامل متعدد المستأجرين',
    stack: ['Next.js 15', 'TypeScript', 'Prisma', 'Stripe Subscriptions'],
    license: 'Agency Unlimited',
    shortEn: 'Production-ready multi-tenant SaaS boilerplate with organization workspaces, RBAC roles, metered Stripe billing, SSO/OAuth, audit logs, and dark/light admin UI.',
    shortAr: 'نواة SaaS جاهزة للإنتاج تدعم مساحات عمل الشركات، وصلاحيات RBAC، وفوترة Stripe، وسجلات التدقيق.',
    featuresEn: ['Workspace/team multi-tenancy with custom domains', 'Role-based access control & team invitations', 'Stripe subscriptions, seats & usage metering', 'API key management & outbound webhooks', 'Complete audit trail & super-admin impersonation'],
    featuresAr: ['تعدد مستأجرين مع مساحات عمل ونطاقات مخصصة', 'صلاحيات دقيقة حسب الدور ودعوات الأعضاء', 'اشتراكات Stripe وفوترة حسب المقاعد أو الاستهلاك', 'إدارة مفاتيح API وإرسال Webhooks', 'سجلات تدقيق كاملة ولوحة مدير النظام']
  },
  {
    sku: 'CV-SA-002', category: 'saas-dashboards', featured: true, isNew: false, price: 169, oldPrice: 199, version: 'v3.4', accent: '#6366F1', layoutStyle: 'crm-pipeline',
    name: 'DealPulse CRM — Sales Pipeline & Lead Suite',
    nameAr: 'DealPulse CRM — نظام إدارة العملاء وخط المبيعات',
    stack: ['ASP.NET Core 10', 'EF Core', 'SQL Server', 'Chart.js'],
    license: 'Extended Commercial',
    shortEn: 'Modern CRM and revenue operations script with drag-and-drop deal stages, email sync, activity timelines, lead scoring, and weighted sales forecasting.',
    shortAr: 'نظام CRM احترافي لإدارة الصفقات والعملاء المحتملين مع لوحة مراحل تفاعلية وتوقعات المبيعات.',
    featuresEn: ['Drag-and-drop Kanban sales pipeline boards', 'Weighted revenue forecast & quota tracking', 'Unified contact timeline: calls, emails & notes', 'Lead scoring automation & web-to-lead forms', 'Exportable executive KPI reports (CSV/PDF)'],
    featuresAr: ['لوحات كانبان تفاعلية لمراحل الصفقات', 'توقعات الإيرادات المرجّحة ومتابعة الأهداف', 'سجل زمني موحد للمكالمات والرسائل والملاحظات', 'تقييم تلقائي للعملاء المحتملين ونماذج جذب', 'تقارير تنفيذية قابلة للتصدير بصيغتي CSV وPDF']
  },
  {
    sku: 'CV-SA-003', category: 'saas-dashboards', featured: false, isNew: true, price: 159, oldPrice: null, version: 'v2.8', accent: '#10B981', layoutStyle: 'fintech-hub',
    name: 'LedgerFlow — FinTech Billing & MRR Analytics',
    nameAr: 'LedgerFlow — منصة تحليلات الفوترة والإيرادات المالية',
    stack: ['React 19', 'TypeScript', 'Node.js', 'PostgreSQL'],
    license: 'Extended Commercial',
    shortEn: 'SaaS financial intelligence dashboard tracking MRR, ARR, LTV, net revenue retention, automated VAT/tax invoices, and multi-currency payouts.',
    shortAr: 'لوحة تحليلات مالية لمتابعة MRR وARR ومعدل النمو والاحتفاظ بالعملاء وإصدار فواتير متعددة العملات.',
    featuresEn: ['Live MRR, ARR, churn & LTV cohort charts', 'Multi-currency invoicing with VAT/GST rules', 'Automated revenue recognition schedules', 'Cashflow runway & scenario forecasting', 'Stripe, Paddle & bank CSV import connectors'],
    featuresAr: ['مخططات فورية لمؤشرات MRR وARR ومعدل التسرب', 'فوترة متعددة العملات مع قواعد الضريبة', 'جداول اعتراف تلقائي بالإيرادات', 'توقعات التدفق النقدي وسيناريوهات النمو', 'ربط جاهز مع Stripe وملفات البنوك']
  },
  {
    sku: 'CV-SA-004', category: 'saas-dashboards', featured: false, isNew: false, price: 139, oldPrice: 169, version: 'v3.1', accent: '#8B5CF6', layoutStyle: 'kanban-workspace',
    name: 'SprintDeck — Project Management & Kanban SaaS',
    nameAr: 'SprintDeck — منصة إدارة المشاريع والمهام بنظام كانبان',
    stack: ['Vue 3', 'Nuxt 3', 'Node.js', 'PostgreSQL'],
    license: 'Standard Commercial',
    shortEn: 'Collaborative project workspace inspired by Linear & Jira with Kanban boards, Gantt timelines, sprint velocity charts, time tracking, and client guest links.',
    shortAr: 'مساحة عمل جماعية لإدارة المشاريع تدعم لوحات كانبان ومخطط جانت وتتبع الوقت ومشاركة العملاء.',
    featuresEn: ['Kanban, List, Calendar & Gantt timeline views', 'Built-in stopwatch time tracking & billable hours', 'Sprint burndown & team workload charts', 'Real-time mentions, comments & file attachments', 'Read-only client roadmap share links'],
    featuresAr: ['عروض متعددة: كانبان، قائمة، تقويم ومخطط جانت', 'مؤقت مدمج لتتبع الساعات القابلة للفوترة', 'مخططات سرعة الإنجاز وتوزيع أعباء الفريق', 'تعليقات وإشارات فورية ومرفقات للمهام', 'روابط مشاركة آمنة لمتابعة العميل']
  },
  {
    sku: 'CV-SA-005', category: 'saas-dashboards', featured: false, isNew: false, price: 179, oldPrice: null, version: 'v3.7', accent: '#0EA5E9', layoutStyle: 'saas-analytics',
    name: 'PeopleCore HR — Payroll & Attendance System',
    nameAr: 'PeopleCore HR — نظام الموارد البشرية والرواتب والحضور',
    stack: ['Laravel 12', 'Livewire 3', 'MySQL', 'Tailwind CSS'],
    license: 'Extended Commercial',
    shortEn: 'Complete HRIS and payroll management script with employee directory, shift scheduling, GPS/QR attendance, leave approvals, and automated PDF payslips.',
    shortAr: 'نظام موارد بشرية متكامل يشمل سجل الموظفين، والورديات، والحضور، وطلبات الإجازات، وكشوف الرواتب.',
    featuresEn: ['One-click monthly payroll run & PDF payslips', 'Leave request workflows & balance tracking', 'Shift rosters, overtime & attendance logs', 'Onboarding checklists & document vault', 'Employee self-service portal (AR & EN)'],
    featuresAr: ['تشغيل مسير الرواتب الشهري وكشوف PDF بنقرة', 'دورة اعتماد الإجازات وحساب الأرصدة', 'جداول الورديات والعمل الإضافي وسجل الحضور', 'قوائم التعيين وأرشيف وثائق الموظفين', 'بوابة خدمة ذاتية للموظفين بالعربية والإنجليزية']
  },
  {
    sku: 'CV-SA-006', category: 'saas-dashboards', featured: false, isNew: false, price: 189, oldPrice: 229, version: 'v4.1', accent: '#F59E0B', layoutStyle: 'erp-inventory',
    name: 'StockPilot ERP — Inventory, Warehouse & POS',
    nameAr: 'StockPilot ERP — نظام المخازن ونقاط البيع السحابي',
    stack: ['ASP.NET Core 10', 'SQL Server', 'Bootstrap-free CSS', 'SignalR'],
    license: 'Agency Unlimited',
    shortEn: 'Cloud inventory and retail POS suite supporting multi-warehouse transfers, supplier purchase orders, barcode scanning, thermal receipts, and profit-loss reports.',
    shortAr: 'نظام إدارة مخازن ونقطة بيع POS يدعم التحويل بين المستودعات، وأوامر الشراء، والباركود وتقارير الأرباح.',
    featuresEn: ['Touch-friendly POS terminal with offline queue', 'Multi-warehouse stock transfers & cycle counts', 'Supplier purchase orders & landed cost tracking', 'Barcode label printing & serial/lot numbers', 'Real-time COGS, margin & tax reports'],
    featuresAr: ['واجهة نقطة بيع سريعة تعمل حتى عند انقطاع الشبكة', 'تحويلات وجرد دوري لعدة مستودعات', 'أوامر شراء الموردين وحساب التكلفة النهائية', 'طباعة ملصقات الباركود وتتبع الأرقام التسلسلية', 'تقارير فورية لهوامش الربح والضرائب']
  },
  {
    sku: 'CV-SA-007', category: 'saas-dashboards', featured: false, isNew: true, price: 129, oldPrice: null, version: 'v2.9', accent: '#EC4899', layoutStyle: 'helpdesk-inbox',
    name: 'DeskWave — Omnichannel Helpdesk & Ticketing',
    nameAr: 'DeskWave — نظام الدعم الفني والتذاكر متعدد القنوات',
    stack: ['Next.js 15', 'Node.js', 'PostgreSQL', 'WebSockets'],
    license: 'Standard Commercial',
    shortEn: 'Customer support and ticketing SaaS featuring shared team inbox, SLA breach timers, knowledge base portal, canned replies, and CSAT satisfaction surveys.',
    shortAr: 'منصة دعم فني وتذاكر تشمل صندوق وارد مشترك، ومؤقتات SLA، وقاعدة معرفة، واستطلاعات رضا العملاء.',
    featuresEn: ['Unified ticket inbox with collision detection', 'SLA policies, escalation rules & priority queues', 'Public self-service Knowledge Base & search', 'Macro templates & internal agent whisper notes', 'Post-resolution CSAT rating & agent metrics'],
    featuresAr: ['صندوق تذاكر موحد يمنع تضارب ردود الموظفين', 'سياسات SLA وقواعد التصعيد التلقائي', 'قاعدة معرفة عامة قابلة للبحث للعملاء', 'قوالب ردود جاهزة وملاحظات داخلية للفريق', 'استطلاعات رضا العملاء وتقارير أداء الدعم']
  },
  {
    sku: 'CV-SA-008', category: 'saas-dashboards', featured: false, isNew: true, price: 149, oldPrice: 179, version: 'v2.4', accent: '#A855F7', layoutStyle: 'ai-studio',
    name: 'PromptForge — AI Content & SaaS Studio Kit',
    nameAr: 'PromptForge — منصة SaaS لتوليد المحتوى بالذكاء الاصطناعي',
    stack: ['Next.js 15', 'TypeScript', 'Ollama / OpenAI', 'PostgreSQL'],
    license: 'Extended Commercial',
    shortEn: 'Turnkey AI wrapper SaaS platform with credit wallets, streaming chat completions, prompt template library, team workspaces, and usage-based billing.',
    shortAr: 'منصة SaaS جاهزة لخدمات الذكاء الاصطناعي بمحفظة رصيد، ومحادثة فورية متدفقة، ومكتبة قوالب أوامر.',
    featuresEn: ['Plug-and-play Ollama, Gemini & OpenAI adapters', 'Token credit wallet & top-up billing packages', '60+ customizable prompt workflow templates', 'Streaming markdown responses with code highlight', 'Admin rate limiting & model cost tracking'],
    featuresAr: ['ربط مرن مع Ollama وGemini وOpenAI', 'نظام رصيد توكنز وباقات شحن واشتراكات', 'أكثر من 60 قالبًا جاهزًا لسير عمل المحتوى', 'عرض فوري متدفق للردود وتنسيق الأكواد', 'لوحة تحكم للحدود اليومية وتكلفة النماذج']
  },
  {
    sku: 'CV-SA-009', category: 'saas-dashboards', featured: false, isNew: false, price: 119, oldPrice: null, version: 'v2.3', accent: '#3B82F6', layoutStyle: 'kanban-workspace',
    name: 'PulsePost — Social Media Scheduler & Analytics',
    nameAr: 'PulsePost — منصة جدولة ونشر محتوى الشبكات الاجتماعية',
    stack: ['Laravel 12', 'Vue 3', 'Redis Queues', 'MySQL'],
    license: 'Standard Commercial',
    shortEn: 'Social media publishing SaaS with visual content calendar, multi-brand workspaces, approval workflows, hashtag sets, and engagement analytics.',
    shortAr: 'منصة لإدارة وجدولة المنشورات مع تقويم بصري، واعتماد المحتوى، ومجموعات الوسوم، وتحليلات التفاعل.',
    featuresEn: ['Visual drag-and-drop monthly content calendar', 'Multi-client brand kits & post approval flow', 'Best-time-to-post queue & evergreen recycling', 'UTM link shortener & click analytics', 'Exportable white-label monthly client reports'],
    featuresAr: ['تقويم شهري مرئي لجدولة المنشورات بالسحب والإفلات', 'مساحات متعددة للعملاء مع دورة اعتماد', 'نشر في أفضل الأوقات وإعادة تدوير المحتوى', 'اختصار روابط UTM وتتبع النقرات', 'تقارير شهرية جاهزة بشعار الوكالة']
  },
  {
    sku: 'CV-SA-010', category: 'saas-dashboards', featured: false, isNew: false, price: 115, oldPrice: null, version: 'v3.0', accent: '#14B8A6', layoutStyle: 'fintech-hub',
    name: 'ClearBooks — Cloud Invoicing & Accounting App',
    nameAr: 'ClearBooks — نظام الفوترة والمحاسبة السحابية للشركات',
    stack: ['ASP.NET Core 10', 'EF Core', 'SQL Server', 'Tailwind CSS'],
    license: 'Standard Commercial',
    shortEn: 'Double-entry small-business accounting and invoicing SaaS with recurring invoices, expense receipt capture, profit & loss statements, and client payment portals.',
    shortAr: 'نظام محاسبة وفوترة سحابي يدعم الفواتير الدورية وتتبع المصروفات وقائمة الدخل وبوابة سداد العملاء.',
    featuresEn: ['Branded recurring invoices & overdue reminders', 'Expense categorization & receipt OCR hooks', 'Balance sheet, P&L & cashflow statements', 'Client portal to view history & download PDFs', 'Multi-tax jurisdiction & currency ledger'],
    featuresAr: ['فواتير دورية مخصصة وتنبيهات تلقائية للتأخير', 'تصنيف المصروفات وأرشفة الإيصالات', 'قائمة الدخل والميزانية العمومية والتدفقات', 'بوابة خاصة للعميل لاستعراض فواتيره وPDF', 'دعم عدة ضرائب وعملات محاسبية']
  },
  {
    sku: 'CV-SA-011', category: 'saas-dashboards', featured: false, isNew: false, price: 155, oldPrice: 185, version: 'v2.7', accent: '#06B6D4', layoutStyle: 'saas-analytics',
    name: 'NodePulse — Real-Time Server & IoT Telemetry',
    nameAr: 'NodePulse — لوحة مراقبة السيرفرات وإنترنت الأشياء',
    stack: ['React 19', 'Node.js', 'TimescaleDB', 'WebSockets'],
    license: 'Extended Commercial',
    shortEn: 'High-frequency observability and IoT monitoring dashboard with live CPU/memory/sensor streams, anomaly threshold alerts, incident timelines, and public status pages.',
    shortAr: 'لوحة مراقبة فورية للخوادم وأجهزة IoT مع رسوم بيانية لحظية، وتنبيهات الأعطال، وصفحة حالة عامة.',
    featuresEn: ['Sub-second WebSocket metric stream charts', 'Threshold & anomaly alert rules (Webhook/Email)', 'Public white-label uptime status pages', 'Device fleet grouping & heartbeat monitoring', 'Historical 90-day metric rollup & CSV export'],
    featuresAr: ['مخططات لحظية فائقة السرعة عبر WebSockets', 'قواعد تنبيه ذكية عند تجاوز الحدود', 'صفحات حالة عامة لعرض نسبة التشغيل', 'تنظيم مجموعات الأجهزة ومراقبة النبض', 'أرشفة تاريخية لـ 90 يومًا وتصدير البيانات']
  },
  {
    sku: 'CV-SA-012', category: 'saas-dashboards', featured: false, isNew: false, price: 109, oldPrice: null, version: 'v2.5', accent: '#6366F1', layoutStyle: 'crm-pipeline',
    name: 'RetainHQ — Agency Client Portal & Retainers',
    nameAr: 'RetainHQ — بوابة عملاء الوكالات وإدارة العقود الشهرية',
    stack: ['Next.js 15', 'Tailwind CSS', 'Supabase / Postgres', 'Stripe'],
    license: 'Standard Commercial',
    shortEn: 'Productized agency portal for design and dev studios featuring client request queues, deliverable approvals, retainer billing, and shared file vaults.',
    shortAr: 'بوابة احترافية لوكالات التصميم والبرمجة لإدارة طلبات العملاء واعتماد التسليمات والاشتراكات.',
    featuresEn: ['White-label client login & custom branding', 'Active request queue with priority sorting', 'File & Figma/staging preview approval sign-off', 'Retainer subscription & one-off milestone invoices', 'Embedded client messaging & activity digest'],
    featuresAr: ['بوابة بهوية الوكالة الخاصة ودخول العملاء', 'قائمة طلبات نشطة مرتبة حسب الأولوية', 'اعتماد التسليمات ومعاينة الملفات والروابط', 'فوترة العقود الشهرية والدفعات المرحلية', 'مراسلة مدمجة وملخص يومي للنشاط']
  },
  {
    sku: 'CV-SA-013', category: 'saas-dashboards', featured: false, isNew: false, price: 135, oldPrice: null, version: 'v3.0', accent: '#F97316', layoutStyle: 'helpdesk-inbox',
    name: 'MailOrbit — Email Marketing & Automation SaaS',
    nameAr: 'MailOrbit — منصة التسويق بالبريد والأتمتة الذكية',
    stack: ['Laravel 12', 'Redis', 'Vue 3', 'MySQL'],
    license: 'Extended Commercial',
    shortEn: 'Self-hosted email campaign and drip automation platform with drag-and-drop HTML email builder, audience segmentation, A/B subject tests, and SMTP/SES routing.',
    shortAr: 'منصة تسويق بريدي وأتمتة حملات مع محرر قوالب مرئي، وتقسيم الجمهور، واختبارات A/B، وربط SMTP/SES.',
    featuresEn: ['Visual drag-and-drop responsive email builder', 'Visual drip sequence & trigger automations', 'Audience segmentation & tag rules', 'Open, click-map & bounce analytics', 'Multi-SMTP, Amazon SES & Postmark connectors'],
    featuresAr: ['محرر رسائل بريدية مرئي متجاوب بالسحب والإفلات', 'أتمتة سلاسل الرسائل حسب سلوك المشترك', 'تقسيم دقيق لقوائم المشتركين والوسوم', 'تحليلات الفتح والنقر والارتداد بالتفصيل', 'ربط جاهز مع Amazon SES وSMTP وPostmark']
  },
  {
    sku: 'CV-SA-014', category: 'saas-dashboards', featured: false, isNew: false, price: 125, oldPrice: null, version: 'v2.1', accent: '#8B5CF6', layoutStyle: 'ai-studio',
    name: 'FlagShip — Feature Flags & A/B Testing Console',
    nameAr: 'FlagShip — لوحة إدارة الميزات وتجارب A/B للمطورين',
    stack: ['ASP.NET Core 10', 'Redis', 'React 19', 'PostgreSQL'],
    license: 'Standard Commercial',
    shortEn: 'Developer feature management platform with gradual percentage rollouts, environment targeting, kill switches, and statistical A/B experiment tracking.',
    shortAr: 'منصة تحكم بالميزات للمطورين تدعم الإطلاق التدريجي، ومفاتيح الإيقاف الفوري، واختبارات A/B الإحصائية.',
    featuresEn: ['Instant kill-switch & percentage rollout sliders', 'Dev, Staging & Production environment isolation', 'Targeting rules by user segment, country or plan', 'Bayesian A/B conversion winner calculator', 'Lightweight JS, .NET & PHP evaluation SDKs'],
    featuresAr: ['تفعيل وإيقاف فوري وإطلاق تدريجي بالنسب', 'فصل كامل لبيئات التطوير والتجربة والإنتاج', 'استهداف دقيق حسب الشريحة أو الدولة أو الخطة', 'حاسبة إحصائية لتحديد النسخة الفائزة في A/B', 'مكتبات خفيفة جاهزة لـ JS و.NET وPHP']
  },
  {
    sku: 'CV-SA-015', category: 'saas-dashboards', featured: false, isNew: false, price: 165, oldPrice: 195, version: 'v2.8', accent: '#475569', layoutStyle: 'erp-inventory',
    name: 'CaseVault — Legal Case & Document SaaS',
    nameAr: 'CaseVault — نظام إدارة القضايا والوثائق لمكاتب المحاماة',
    stack: ['ASP.NET Core 10', 'EF Core', 'SQL Server', 'Tailwind CSS'],
    license: 'Extended Commercial',
    shortEn: 'Practice management system for law firms with matter tracking, court deadline calendars, trust accounting, billable time logs, and encrypted client document rooms.',
    shortAr: 'نظام إدارة لمكاتب المحاماة يضم متابعة القضايا، وتقويم الجلسات، والساعات القابلة للفوترة، وخزنة المستندات.',
    featuresEn: ['Matter lifecycle & court hearing calendar', 'Automated conflict-of-interest checker', 'Billable hours timer & retainer ledger', 'Encrypted client document upload portal', 'Role-scoped audit trails & PDF case briefs'],
    featuresAr: ['متابعة مراحل القضايا وتقويم مواعيد الجلسات', 'فحص تلقائي لتعارض المصالح', 'تتبع ساعات العمل القانونية والأتعاب', 'بوابة مشفرة لرفع مستندات الموكلين', 'سجلات تدقيق وملخصات قضايا PDF']
  },

  // ================= 3. BOOKING, LMS & SERVICE PORTALS (15) =================
  {
    sku: 'CV-BL-001', category: 'booking-lms-portals', featured: true, isNew: true, price: 169, oldPrice: 199, version: 'v4.3', accent: '#10B981', layoutStyle: 'lms-academy',
    name: 'EduStream Pro — Online Academy & Video LMS',
    nameAr: 'EduStream Pro — منصة أكاديمية تعليمية ودورات فيديو',
    stack: ['Laravel 12', 'Vue 3', 'MySQL', 'HLS Streaming'],
    license: 'Extended Commercial',
    shortEn: 'Complete e-learning and course marketplace platform with DRM-friendly HLS video player, quizzes, assignments, instructor payouts, and verifiable PDF certificates.',
    shortAr: 'منصة تعليم إلكتروني متكاملة بمشغل فيديو محمي HLS، واختبارات تفاعلية، وشهادات PDF موثقة، ولوحة مدربين.',
    featuresEn: ['Adaptive HLS video player with chapter bookmarks', 'Interactive quizzes, grading rubrics & certificates', 'Multi-instructor revenue share & payout dashboard', 'Course bundles, drip lessons & coupon codes', 'Student discussion Q&A & progress analytics'],
    featuresAr: ['مشغل فيديو متكيف HLS مع فواصل الدروس', 'اختبارات تفاعلية وتصحيح وإصدار شهادات موثقة', 'لوحة متعددة المدربين مع تقاسم الأرباح', 'باقات دورات وجدولة دروس وكوبونات خصم', 'منتدى أسئلة للطلاب وتتبع نسب الإنجاز']
  },
  {
    sku: 'CV-BL-002', category: 'booking-lms-portals', featured: true, isNew: false, price: 159, oldPrice: 189, version: 'v3.2', accent: '#06B6D4', layoutStyle: 'clinic-booking',
    name: 'CareSlot — Clinic, Doctor & Telemedicine Portal',
    nameAr: 'CareSlot — بوابة حجز العيادات والأطباء والاستشارات عن بُعد',
    stack: ['ASP.NET Core 10', 'EF Core', 'SQL Server', 'WebRTC'],
    license: 'Extended Commercial',
    shortEn: 'Healthcare scheduling and telemedicine portal with specialty search, real-time doctor slot availability, encrypted video consultations, and digital patient records.',
    shortAr: 'منصة لحجز مواعيد الأطباء والعيادات مع جدول أوقات مباشر، واستشارات فيديو مشفرة، وملف رقمي للمريض.',
    featuresEn: ['Multi-clinic & specialty doctor directory', 'Live slot booking with automated SMS/email reminders', 'Integrated WebRTC HD video consultation room', 'Digital e-prescriptions & visit summary PDFs', 'Patient history timeline & insurance fields'],
    featuresAr: ['دليل عيادات وأطباء مصنف حسب التخصص', 'حجز فوري للمواعيد مع تذكيرات تلقائية', 'غرفة استشارة فيديو مشفرة عبر WebRTC', 'إصدار وصفات طبية رقمية وملخصات زيارة PDF', 'سجل زمني للمريض وبيانات التأمين']
  },
  {
    sku: 'CV-BL-003', category: 'booking-lms-portals', featured: false, isNew: true, price: 189, oldPrice: null, version: 'v3.5', accent: '#6366F1', layoutStyle: 'hotel-booking',
    name: 'StaySphere — Hotel & Vacation Rental Engine',
    nameAr: 'StaySphere — محرك حجوزات الفنادق والشاليهات والمنتجعات',
    stack: ['Next.js 15', 'TypeScript', 'PostgreSQL', 'Stripe'],
    license: 'Agency Unlimited',
    shortEn: 'Direct hotel and vacation rental booking platform with seasonal dynamic rates, interactive map search, iCal channel sync, and instant reservation vouchers.',
    shortAr: 'محرك حجز مباشر للفنادق والشاليهات بأسعار موسمية مرنة، وخريطة تفاعلية، ومزامنة iCal، وقسائم حجز فورية.',
    featuresEn: ['Real-time room availability & seasonal rate rules', 'Interactive map search with amenity filters', 'Two-way iCal calendar sync (Airbnb/Booking)', 'Extra add-ons: airport transfer & breakfast', 'Branded booking confirmation & check-in QR'],
    featuresAr: ['توفر فوري للغرف وتسعير موسمي ذكي', 'بحث على الخريطة مع فلاتر المرافق', 'مزامنة ثنائية للتقويم عبر iCal', 'إضافات اختيارية: توصيل مطار وإفطار', 'تأكيد حجز فوري مع رمز QR لتسجيل الوصول']
  },
  {
    sku: 'CV-BL-004', category: 'booking-lms-portals', featured: false, isNew: false, price: 99, oldPrice: 129, version: 'v2.6', accent: '#EC4899', layoutStyle: 'clinic-booking',
    name: 'GlowBook — Salon, Spa & Multi-Staff Booking',
    nameAr: 'GlowBook — نظام حجز الصالونات والسبا وإدارة المختصين',
    stack: ['Laravel 12', 'Livewire 3', 'MySQL', 'Tailwind CSS'],
    license: 'Standard Commercial',
    shortEn: 'Appointment scheduling platform for salons, barbershops, and wellness spas with staff rosters, service duration buffers, deposit payments, and gift packages.',
    shortAr: 'نظام حجز مواعيد للصالونات والسبا يدعم جداول الموظفين ومدة الخدمات ودفعات العربون وباقات الهدايا.',
    featuresEn: ['Staff-specific calendars & break/buffer rules', 'Multi-service bundled appointment checkout', 'No-show deposit protection & easy rescheduling', 'Membership passes & digital gift cards', 'Automated post-visit review & rebooking invites'],
    featuresAr: ['تقويم مستقل لكل مختص مع فترات الراحة', 'حجز عدة خدمات متتابعة في موعد واحد', 'دفعة عربون لحماية المواعيد وإعادة الجدولة', 'باقات عضوية وبطاقات هدايا إلكترونية', 'دعوات تلقائية للتقييم وإعادة الحجز']
  },
  {
    sku: 'CV-BL-005', category: 'booking-lms-portals', featured: false, isNew: false, price: 119, oldPrice: null, version: 'v2.4', accent: '#F59E0B', layoutStyle: 'hotel-booking',
    name: 'DeskHub — Coworking & Meeting Room Portal',
    nameAr: 'DeskHub — منصة حجز مساحات العمل المشتركة وقاعات الاجتماعات',
    stack: ['React 19', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
    license: 'Standard Commercial',
    shortEn: 'Space booking script for coworking hubs and business centers offering hot-desk day passes, hourly meeting room reservations, interactive floorplans, and member credits.',
    shortAr: 'سكربت لمساحات العمل المشتركة يتيح حجز المكاتب اليومية وقاعات الاجتماعات بالساعة مع مخطط تفاعلي.',
    featuresEn: ['Interactive clickable floorplan seat picker', 'Hourly meeting rooms & monthly desk plans', 'Member credit allowance & overage billing', 'Smart door-access webhook integration', 'Visitor pass QR registration at front desk'],
    featuresAr: ['مخطط طابق تفاعلي لاختيار المكتب أو القاعة', 'حجز قاعات بالساعة وباقات مكاتب شهرية', 'نظام رصيد ساعات للأعضاء وفوترة الزيادة', 'ربط جاهز مع أقفال الدخول الذكية', 'تسجيل الزوار وإصدار بطاقة QR للاستقبال']
  },
  {
    sku: 'CV-BL-006', category: 'booking-lms-portals', featured: false, isNew: false, price: 129, oldPrice: 149, version: 'v3.1', accent: '#3B82F6', layoutStyle: 'portal-directory',
    name: 'HirePulse — Job Board & Recruitment ATS Portal',
    nameAr: 'HirePulse — بوابة التوظيف ونظام تتبع المتقدمين ATS',
    stack: ['ASP.NET Core 10', 'SQL Server', 'Tailwind CSS', 'HTMX'],
    license: 'Extended Commercial',
    shortEn: 'Two-sided job board and applicant tracking system with paid employer job packages, resume builder, candidate pipeline stages, and salary range filters.',
    shortAr: 'بوابة توظيف متكاملة تجمع أصحاب العمل والباحثين مع باقات نشر الوظائف ومنشئ السيرة ونظام ATS.',
    featuresEn: ['Monetizable featured job & resume-access plans', 'Employer ATS pipeline with interview scheduling', 'Candidate profile & structured CV builder', 'Instant job alerts by skill, remote & salary', 'Company review profiles & verified employer badges'],
    featuresAr: ['باقات مدفوعة لنشر الوظائف المميزة والبحث بالسير', 'نظام ATS للشركات لفرز المتقدمين والمقابلات', 'منشئ سيرة ذاتية منظم لملف المرشح', 'تنبيهات فورية للوظائف حسب المهارة والراتب', 'صفحات شركات موثقة وتقييمات بيئة العمل']
  },
  {
    sku: 'CV-BL-007', category: 'booking-lms-portals', featured: false, isNew: true, price: 175, oldPrice: 209, version: 'v3.4', accent: '#14B8A6', layoutStyle: 'hotel-booking',
    name: 'EstateGrid — Real Estate & Virtual Tour Portal',
    nameAr: 'EstateGrid — بوابة العقارات والبحث بالخريطة والجولات الافتراضية',
    stack: ['Next.js 15', 'PostgreSQL', 'Mapbox / Leaflet', 'Tailwind CSS'],
    license: 'Extended Commercial',
    shortEn: 'Property listing marketplace for agencies and brokers with split-screen map search, 360° virtual tour embeds, mortgage calculator, and viewing scheduler.',
    shortAr: 'منصة عقارية للوكالات والوسطاء مع بحث متزامن على الخريطة، وجولات 360 درجة، وحاسبة التمويل العقاري.',
    featuresEn: ['Split-screen interactive map & polygon drawing', '360° virtual tour & floorplan viewer', 'Built-in mortgage & ROI rental calculator', 'Agent subscription tiers & featured listings', 'Direct property tour booking & WhatsApp lead'],
    featuresAr: ['خريطة تفاعلية متزامنة مع رسم نطاق البحث', 'عرض الجولات الافتراضية ومخططات الشقق', 'حاسبة التمويل العقاري والعائد الإيجاري', 'باقات اشتراك للوكلاء وتمييز الإعلانات', 'حجز معاينة عقارية فورية وتواصل مباشر']
  },
  {
    sku: 'CV-BL-008', category: 'booking-lms-portals', featured: false, isNew: false, price: 139, oldPrice: null, version: 'v2.9', accent: '#8B5CF6', layoutStyle: 'event-tickets',
    name: 'TicketNova — Event Ticketing & QR Check-In',
    nameAr: 'TicketNova — منصة تذاكر الفعاليات والمسح السريع بـ QR',
    stack: ['Laravel 12', 'Vue 3', 'MySQL', 'QR Scanner'],
    license: 'Extended Commercial',
    shortEn: 'Event marketplace and ticketing system supporting multi-tier tickets, interactive seat maps, promo codes, wallet PDF tickets, and mobile web QR gate scanner.',
    shortAr: 'منصة بيع تذاكر الفعاليات والمؤتمرات بفئات متعددة، وخرائط مقاعد، وتذاكر PDF وماسح QR للبوابات.',
    featuresEn: ['Early-bird, VIP & group ticket tiers', 'Interactive venue seat-map selection', 'Signed tamper-proof QR tickets (PDF & Wallet)', 'Browser-based gate check-in scanner app', 'Organizer dashboard with live attendance stats'],
    featuresAr: ['فئات تذاكر متعددة: مبكر، VIP، ومجموعات', 'اختيار المقاعد على مخطط القاعة التفاعلي', 'تذاكر QR موقّعة ومؤمّنة ضد التزوير', 'تطبيق ويب لمسح التذاكر عند البوابات', 'لوحة للمنظمين بإحصائيات الحضور المباشر']
  },
  {
    sku: 'CV-BL-009', category: 'booking-lms-portals', featured: false, isNew: false, price: 145, oldPrice: null, version: 'v2.7', accent: '#EF4444', layoutStyle: 'hotel-booking',
    name: 'DriveReserve — Car Rental & Fleet Booking',
    nameAr: 'DriveReserve — نظام تأجير السيارات وإدارة الأسطول',
    stack: ['ASP.NET Core 10', 'EF Core', 'SQL Server', 'Tailwind CSS'],
    license: 'Standard Commercial',
    shortEn: 'Vehicle rental booking engine with pickup/drop-off branch logic, daily/weekly rate tiers, insurance & GPS extras, driver license upload, and fleet maintenance calendar.',
    shortAr: 'محرك حجز وتأجير سيارات مع اختيار فرع الاستلام والتسليم، وإضافات التأمين، وجدول صيانة الأسطول.',
    featuresEn: ['Conflict-free fleet availability calendar', 'Airport & multi-branch pickup/return fees', 'Insurance tiers, child seat & GPS add-ons', 'Digital rental agreement PDF & license upload', 'Vehicle service & inspection reminder alerts'],
    featuresAr: ['تقويم توفر الأسطول دون تعارض حجوزات', 'احتساب رسوم الاستلام والتسليم بين الفروع والمطار', 'إضافات التأمين الشامل ومقاعد الأطفال وGPS', 'عقد إيجار رقمي PDF ورفع رخصة القيادة', 'تنبيهات الصيانة الدورية وفحص المركبات']
  },
  {
    sku: 'CV-BL-010', category: 'booking-lms-portals', featured: false, isNew: false, price: 109, oldPrice: null, version: 'v2.3', accent: '#F97316', layoutStyle: 'clinic-booking',
    name: 'FitPass — Gym, Studio & Class Membership App',
    nameAr: 'FitPass — منصة النوادي الرياضية وحجز الحصص التدريبية',
    stack: ['Next.js 15', 'Prisma', 'PostgreSQL', 'Stripe'],
    license: 'Standard Commercial',
    shortEn: 'Fitness studio booking and membership script with recurring class schedules, waitlist auto-promotion, trainer bios, class credit packs, and QR check-in.',
    shortAr: 'نظام حجز حصص النوادي الرياضية والمدربين مع قوائم الانتظار التلقائية وباقات الحصص وبطاقة QR.',
    featuresEn: ['Weekly timetable with instant spot reservation', 'Automated waitlist promotion on cancellations', 'Class pack credits & monthly unlimited passes', 'Personal trainer 1-on-1 booking add-on', 'Member attendance streaks & QR club pass'],
    featuresAr: ['جدول حصص أسبوعي مع حجز فوري للمقعد', 'ترقية تلقائية من قائمة الانتظار عند الإلغاء', 'باقات حصص مرنة واشتراكات شهرية مفتوحة', 'حجز جلسات تدريب شخصي 1-on-1', 'بطاقة دخول QR وتتبع انتظام التمرين']
  },
  {
    sku: 'CV-BL-011', category: 'booking-lms-portals', featured: false, isNew: false, price: 119, oldPrice: 139, version: 'v2.8', accent: '#6366F1', layoutStyle: 'lms-academy',
    name: 'ExamForge — Online Testing & Certification LMS',
    nameAr: 'ExamForge — نظام الاختبارات الإلكترونية والشهادات المعتمدة',
    stack: ['ASP.NET Core 10', 'SQL Server', 'SignalR', 'Tailwind CSS'],
    license: 'Standard Commercial',
    shortEn: 'High-stakes online assessment platform featuring randomized question banks, timed exam runner, tab-switch telemetry, instant scoring, and QR-verifiable certificates.',
    shortAr: 'منصة اختبارات وشهادات إلكترونية ببنوك أسئلة عشوائية، ومؤقت اختبار، ومراقبة التبويب، وشهادات بـ QR.',
    featuresEn: ['Randomized question pools & weighted topics', 'MCQ, code snippet, matching & essay questions', 'Focus-loss detection & strict server timers', 'Instant detailed score breakdown & transcripts', 'Public certificate verification URL & QR'],
    featuresAr: ['بنوك أسئلة عشوائية وتوزيع أوزان المحاور', 'أنماط متعددة: اختيار متعدد، كود، ومقالي', 'مؤقت خادم صارم ورصد مغادرة نافذة الاختبار', 'تصحيح فوري وتحليل مفصل للنتائج', 'رابط ورمز QR للتحقق العام من الشهادة']
  },
  {
    sku: 'CV-BL-012', category: 'booking-lms-portals', featured: false, isNew: true, price: 185, oldPrice: 219, version: 'v3.0', accent: '#10B981', layoutStyle: 'portal-directory',
    name: 'GigBridge — Freelance Services Marketplace',
    nameAr: 'GigBridge — سوق الخدمات المصغرة والمستقلين',
    stack: ['Laravel 12', 'Vue 3', 'MySQL', 'Stripe Connect'],
    license: 'Extended Commercial',
    shortEn: 'Freelance gig and milestone project marketplace with service packages (Basic/Standard/Pro), buyer briefs, order delivery rooms, dispute workflow, and seller levels.',
    shortAr: 'سوق للخدمات المصغرة والمستقلين بباقات متعددة، وعروض مشاريع، وغرفة تسليم، ونظام مستويات للبائعين.',
    featuresEn: ['3-tier service packages & custom offer builder', 'Structured order room with revision requests', 'Milestone escrow tracking & seller withdrawal queue', 'Verified buyer reviews & seller level badges', 'Real-time buyer-seller messaging & attachments'],
    featuresAr: ['باقات خدمات ثلاثية وبناء عروض مخصصة', 'غرفة طلب منظمة مع طلبات التعديل والتسليم', 'إدارة الدفعات المرحلية وسحب أرباح المستقلين', 'تقييمات موثقة وشارات مستويات البائعين', 'محادثة فورية مع تبادل الملفات']
  },
  {
    sku: 'CV-BL-013', category: 'booking-lms-portals', featured: false, isNew: false, price: 139, oldPrice: null, version: 'v2.5', accent: '#0EA5E9', layoutStyle: 'event-tickets',
    name: 'TrackSwift — Courier & Parcel Tracking Portal',
    nameAr: 'TrackSwift — بوابة الشحن وتتبع الطرود والخدمات اللوجستية',
    stack: ['ASP.NET Core 10', 'EF Core', 'SQL Server', 'Leaflet'],
    license: 'Extended Commercial',
    shortEn: 'Logistics and courier company portal with instant waybill tracking, shipping rate estimator, pickup booking, printable shipping labels, and hub scan checkpoints.',
    shortAr: 'بوابة شركات الشحن والطرود مع تتبع فوري لبوالص الشحن، وحاسبة الأسعار، وحجز الاستلام، وطباعة الملصقات.',
    featuresEn: ['Public live tracking timeline by AWB number', 'Volumetric weight & zone rate calculator', 'Self-service pickup scheduling & label PDF', 'Hub checkpoint barcode scan updates', 'Corporate shipper portal with monthly billing'],
    featuresAr: ['تتبع عام مباشر لمسار الشحنة برقم البوليصة', 'حاسبة الأسعار بالوزن الحجمي والمناطق', 'حجز استلام طرد وطباعة بوليصة PDF', 'تحديث نقاط الفحص في المراكز بالباركود', 'بوابة للشركات مع كشف حساب شهري']
  },
  {
    sku: 'CV-BL-014', category: 'booking-lms-portals', featured: false, isNew: false, price: 149, oldPrice: null, version: 'v2.6', accent: '#22D3EE', layoutStyle: 'hotel-booking',
    name: 'VoyageCraft — Travel Agency & Tour Builder',
    nameAr: 'VoyageCraft — منصة وكالة السفر وبناء البرامج السياحية',
    stack: ['Next.js 15', 'Tailwind CSS', 'PostgreSQL', 'Stripe'],
    license: 'Standard Commercial',
    shortEn: 'Tour operator and travel agency booking script with day-by-day visual itineraries, group departure dates, traveler passport forms, and PDF travel vouchers.',
    shortAr: 'سكربت وكالات السفر والسياحة ببرنامج رحلات يومي تفاعلي، ومواعيد المجموعات، وقسائم سفر PDF.',
    featuresEn: ['Interactive day-by-day visual tour itineraries', 'Fixed group departures & private custom quotes', 'Per-traveler details & room occupancy pricing', 'Deposit + balance payment schedule support', 'Downloadable itinerary & voucher booklet PDF'],
    featuresAr: ['برامج رحلات مرئية مفصلة يومًا بيوم', 'مواعيد رحلات جماعية وطلبات برامج خاصة', 'بيانات المسافرين وتسعير حسب توزيع الغرف', 'دعم دفع عربون وجدولة المبلغ المتبقي', 'كتيب برنامج الرحلة وقسيمة الحجز بصيغة PDF']
  },
  {
    sku: 'CV-BL-015', category: 'booking-lms-portals', featured: false, isNew: false, price: 135, oldPrice: 159, version: 'v2.4', accent: '#A855F7', layoutStyle: 'lms-academy',
    name: 'MentorLive — 1-on-1 Tutoring & Cohort Classroom',
    nameAr: 'MentorLive — منصة الدروس الخصوصية والفصول المباشرة',
    stack: ['React 19', 'Node.js', 'WebRTC', 'PostgreSQL'],
    license: 'Standard Commercial',
    shortEn: 'Live tutoring marketplace connecting students and mentors with timezone-smart booking, collaborative whiteboard classroom, lesson recordings, and tutor wallets.',
    shortAr: 'منصة تعليم مباشر تربط الطلاب بالمعلمين مع حجز ذكي حسب المنطقة الزمنية وسبورة تفاعلية.',
    featuresEn: ['Timezone-aware tutor availability picker', 'Built-in video room & collaborative whiteboard', 'Trial lesson pricing & recurring session packs', 'Homework file sharing & lesson notes', 'Automated tutor commission & payout ledger'],
    featuresAr: ['جدول مواعيد متوافق تلقائيًا مع المنطقة الزمنية', 'فصل فيديو مباشر مع سبورة بيضاء تفاعلية', 'دروس تجريبية وباقات جلسات أسبوعية', 'مشاركة الواجبات وملاحظات كل درس', 'حساب تلقائي لمستحقات المعلمين']
  },

  // ================= 4. CORPORATE, PORTFOLIO & LANDING KITS (15) =================
  {
    sku: 'CV-CL-001', category: 'corporate-landing-kits', featured: true, isNew: true, price: 69, oldPrice: 89, version: 'v3.2', accent: '#A855F7', layoutStyle: 'hero-startup',
    name: 'NovaLaunch — AI Startup & SaaS Landing Kit',
    nameAr: 'NovaLaunch — قالب صفحات الهبوط للشركات التقنية والذكاء الاصطناعي',
    stack: ['Next.js 15', 'Tailwind CSS', 'TypeScript', 'MDX'],
    license: 'Standard Commercial',
    shortEn: 'Ultra-fast dark-mode startup landing kit with 40+ conversion blocks, interactive pricing toggles, bento feature grids, MDX blog, and 100/100 Lighthouse score.',
    shortAr: 'قالب صفحات هبوط فائق السرعة للشركات الناشئة يضم أكثر من 40 قسمًا، وجداول أسعار تفاعلية، ومدونة MDX.',
    featuresEn: ['40+ modular bento, hero & pricing sections', 'Monthly/annual pricing toggle & ROI slider', 'MDX blog, changelog & customer case studies', 'Newsletter waitlist API & SEO OpenGraph cards', 'Full English LTR & Arabic RTL layout parity'],
    featuresAr: ['أكثر من 40 قسمًا مرنًا جاهزًا للتخصيص', 'مبدّل أسعار شهري وسنوي وحاسبة توفير', 'مدونة MDX وسجل تحديثات وقصص نجاح', 'نموذج قائمة انتظار وبطاقات SEO تلقائية', 'تطابق كامل بين الإنجليزية والعربية RTL']
  },
  {
    sku: 'CV-CL-002', category: 'corporate-landing-kits', featured: true, isNew: false, price: 79, oldPrice: 99, version: 'v2.9', accent: '#EC4899', layoutStyle: 'agency-showcase',
    name: 'Vanguard Studio — Creative Agency Portfolio',
    nameAr: 'Vanguard Studio — موقع ومعرض أعمال للوكالات الإبداعية',
    stack: ['Nuxt 3', 'Vue 3', 'Tailwind CSS', 'GSAP-ready'],
    license: 'Standard Commercial',
    shortEn: 'Bold editorial website template for digital agencies and design studios featuring interactive case study layouts, project estimator form, and smooth transitions.',
    shortAr: 'قالب تحريري جريء لوكالات التصميم والبرمجة مع صفحات دراسات حالة تفاعلية وحاسبة تقدير المشاريع.',
    featuresEn: ['Editorial case-study storytelling templates', 'Interactive project scope & budget estimator', 'Filterable work showcase & reel modal', 'Team culture, careers & press kit pages', 'Fluid responsive typography & reduced-motion support'],
    featuresAr: ['قوالب احترافية لسرد دراسات حالة المشاريع', 'نموذج تفاعلي لتقدير نطاق وميزانية المشروع', 'معرض أعمال قابل للتصفية وعرض فيديو', 'صفحات الفريق والوظائف والملف الصحفي', 'طباعة مرنة ودعم تفضيل تقليل الحركة']
  },
  {
    sku: 'CV-CL-003', category: 'corporate-landing-kits', featured: false, isNew: false, price: 65, oldPrice: null, version: 'v2.4', accent: '#D97706', layoutStyle: 'editorial-corporate',
    name: 'Monolith Arch — Architecture & Interior Site',
    nameAr: 'Monolith Arch — موقع مكاتب الهندسة المعمارية والتصميم الداخلي',
    stack: ['Astro 5', 'Tailwind CSS', 'TypeScript', 'CMS Ready'],
    license: 'Standard Commercial',
    shortEn: 'Minimalist architectural portfolio built with Astro for instantaneous loads, featuring full-bleed project galleries, before/after sliders, and studio blueprint specs.',
    shortAr: 'موقع معماري أنيق مبني بـ Astro بسرعة خارقة مع معارض صور كاملة ومقارنة قبل/بعد ومواصفات المشاريع.',
    featuresEn: ['Zero-JS static speed with Astro islands', 'Before/after renovation comparison slider', 'Project metadata specs: area, location & year', 'Press awards & exhibition timeline page', 'Headless Sanity/Strapi CMS schema included'],
    featuresAr: ['سرعة تحميل فائقة بفضل معمارية Astro', 'أداة مقارنة مرئية قبل وبعد التنفيذ', 'بطاقة مواصفات لكل مشروع: المساحة والموقع والسنة', 'صفحة الجوائز والمعارض والظهور الإعلامي', 'مخطط جاهز للربط مع Sanity أو Strapi']
  },
  {
    sku: 'CV-CL-004', category: 'corporate-landing-kits', featured: false, isNew: false, price: 75, oldPrice: null, version: 'v2.6', accent: '#3B82F6', layoutStyle: 'editorial-corporate',
    name: 'LexPrime — Law Firm & Advisory Corporate Site',
    nameAr: 'LexPrime — موقع مؤسسي لمكاتب المحاماة والاستشارات القانونية',
    stack: ['ASP.NET Core 10', 'Razor Pages', 'SQL Server', 'Tailwind'],
    license: 'Standard Commercial',
    shortEn: 'Authoritative corporate portal for legal practices and consulting firms with practice area directories, partner biographies, legal insights blog, and consultation booking.',
    shortAr: 'بوابة مؤسسية رصينة لمكاتب المحاماة والاستشارات تضم مجالات الممارسة، وسير الشركاء، وحجز الاستشارات.',
    featuresEn: ['Structured practice areas & sector pages', 'Partner & attorney directory with vCard export', 'Legal insights, whitepapers & PDF downloads', 'Confidential consultation intake form', 'WCAG AA accessibility & bilingual AR/EN support'],
    featuresAr: ['صفحات منظمة لمجالات الممارسة والقطاعات', 'دليل الشركاء والمحامين مع تحميل بطاقة vCard', 'مقالات قانونية ودراسات قابلة للتحميل PDF', 'نموذج طلب استشارة سري ومؤمّن', 'متوافق مع معايير الوصول WCAG وباللغتين']
  },
  {
    sku: 'CV-CL-005', category: 'corporate-landing-kits', featured: false, isNew: true, price: 89, oldPrice: 109, version: 'v3.0', accent: '#10B981', layoutStyle: 'hero-startup',
    name: 'VaultBank — FinTech & Digital Banking Website',
    nameAr: 'VaultBank — موقع شركات التقنية المالية والبنوك الرقمية',
    stack: ['Next.js 15', 'TypeScript', 'Tailwind CSS', 'Recharts'],
    license: 'Extended Commercial',
    shortEn: 'High-trust FinTech corporate and product website featuring interactive fee/FX calculators, virtual card showcase, security compliance center, and investor relations.',
    shortAr: 'موقع احترافي لشركات FinTech يتضمن حاسبة عملات ورسوم تفاعلية، وعرض البطاقات الرقمية، ومركز الأمان.',
    featuresEn: ['Interactive FX transfer & savings yield calculator', 'Animated virtual & metal card tier showcase', 'Dedicated Trust, SOC2 & Compliance center', 'Developer API quickstart & status badge', 'Press room & investor metrics section'],
    featuresAr: ['حاسبة تفاعلية لتحويل العملات والعوائد', 'عرض تفاعلي لفئات البطاقات الرقمية والمعدنية', 'مركز مخصص للثقة والأمان والامتثال', 'قسم بدء سريع لـ API المطورين وحالة الخدمة', 'غرفة أخبار وملف علاقات المستثمرين']
  },
  {
    sku: 'CV-CL-006', category: 'corporate-landing-kits', featured: false, isNew: false, price: 39, oldPrice: null, version: 'v2.2', accent: '#22D3EE', layoutStyle: 'dev-portfolio',
    name: 'DevFolio Pro — Engineer Portfolio & MDX Blog',
    nameAr: 'DevFolio Pro — موقع شخصي ومدونة تقنية للمطورين',
    stack: ['Next.js 15', 'MDX', 'Tailwind CSS', 'Shiki'],
    license: 'Standard Commercial',
    shortEn: 'Minimalist developer portfolio, interactive resume, and technical blog with syntax-highlighted MDX code blocks, GitHub repo cards, and printable PDF CV.',
    shortAr: 'موقع شخصي أنيق للمبرمجين مع مدونة تقنية تدعم تلوين الأكواد، وعرض مشاريع GitHub، وسيرة ذاتية للطباعة.',
    featuresEn: ['Syntax-highlighted MDX articles with TOC', 'Live GitHub repository stats & demo cards', 'Interactive career timeline & printable CV', 'Command-palette (`Ctrl+K`) quick navigation', 'RSS feed, sitemap & dynamic OG images'],
    featuresAr: ['مقالات MDX مع تلوين الأكواد وفهرس محتويات', 'بطاقات مشاريع GitHub مع روابط المعاينة', 'مسار مهني تفاعلي وسيرة ذاتية جاهزة للطباعة', 'لوحة أوامر سريعة للتنقل Ctrl+K', 'خلاصة RSS وخريطة موقع وصور مشاركة تلقائية']
  },
  {
    sku: 'CV-CL-007', category: 'corporate-landing-kits', featured: false, isNew: false, price: 59, oldPrice: 75, version: 'v2.8', accent: '#6366F1', layoutStyle: 'docs-portal',
    name: 'DocuCraft — SaaS Documentation & Changelog Kit',
    nameAr: 'DocuCraft — بوابة التوثيق التقني وسجل التحديثات للبرمجيات',
    stack: ['Astro 5', 'React', 'Pagefind Search', 'Tailwind CSS'],
    license: 'Standard Commercial',
    shortEn: 'Developer documentation and API reference portal with instant offline full-text search, interactive API playground tabs, versioned docs, and product changelog.',
    shortAr: 'بوابة توثيق تقني ومرجع API بمحرك بحث فوري، وعلامات تبويب للأكواد، ودعم تعدد الإصدارات وسجل التغييرات.',
    featuresEn: ['Instant full-text search across all guides', 'Multi-language code tabs (cURL, JS, C#, Python)', 'Interactive OpenAPI endpoint explorer', 'Version switcher & product release changelog', 'Helpful/Not-helpful article feedback widget'],
    featuresAr: ['بحث فوري شامل داخل كل أدلة التوثيق', 'تبويبات متعددة اللغات للأكواد البرمجية', 'مستكشف تفاعلي لنقاط نهاية OpenAPI', 'مبدّل إصدارات التوثيق وسجل التحديثات', 'أداة تقييم فائدة المقالات للقراء']
  },
  {
    sku: 'CV-CL-008', category: 'corporate-landing-kits', featured: false, isNew: false, price: 69, oldPrice: null, version: 'v2.1', accent: '#F59E0B', layoutStyle: 'editorial-corporate',
    name: 'BuildCore — Construction & Engineering Group',
    nameAr: 'BuildCore — موقع شركات المقاولات والمجموعات الهندسية',
    stack: ['Laravel 12', 'Blade', 'Alpine.js', 'MySQL'],
    license: 'Standard Commercial',
    shortEn: 'Enterprise website for construction, civil engineering, and industrial groups featuring project portfolio filtering, tender RFQ submissions, and HSE safety reports.',
    shortAr: 'موقع مؤسسي لشركات المقاولات والهندسة يضم أرشيف المشاريع، وتقديم المناقصات، وتقارير السلامة.',
    featuresEn: ['Project archive filtered by sector & status', 'Tender & subcontractor pre-qualification form', 'HSE safety standards & ISO certificate gallery', 'Equipment fleet & subsidiary divisions showcase', 'Admin CMS for news, projects & job openings'],
    featuresAr: ['أرشيف مشاريع مصنف حسب القطاع وحالة التنفيذ', 'نموذج تأهيل المقاولين الفرعيين والمناقصات', 'معرض شهادات ISO ومعايير السلامة المهنية', 'استعراض أسطول المعدات والشركات التابعة', 'لوحة إدارة للأخبار والمشاريع والوظائف']
  },
  {
    sku: 'CV-CL-009', category: 'corporate-landing-kits', featured: false, isNew: false, price: 55, oldPrice: null, version: 'v2.3', accent: '#8B5CF6', layoutStyle: 'agency-showcase',
    name: 'WaveCast — Podcast Network & Audio Media Hub',
    nameAr: 'WaveCast — موقع شبكات البودكاست والمنصات الصوتية',
    stack: ['Next.js 15', 'Tailwind CSS', 'RSS Sync', 'TypeScript'],
    license: 'Standard Commercial',
    shortEn: 'Media-first website for podcasts and audio networks with a persistent global audio player, clickable timestamped transcripts, guest profiles, and sponsor slots.',
    shortAr: 'منصة لشبكات البودكاست مع مشغل صوتي ثابت، ونصوص الحلقات بالفواصل الزمنية، وملفات الضيوف والرعاة.',
    featuresEn: ['Persistent bottom waveform audio player', 'Clickable chapter markers & searchable transcripts', 'Auto-sync episodes from standard RSS feeds', 'Sponsor showcase & media-kit download page', 'Private supporter-only bonus episode feed'],
    featuresAr: ['مشغل صوتي مستمر بموجات صوتية تفاعلية', 'فواصل زمنية قابلة للنقر ونصوص قابلة للبحث', 'مزامنة تلقائية للحلقات عبر خلاصة RSS', 'قسم الرعاة وتحميل الملف الإعلامي', 'حلقات حصرية للمشتركين الداعمين']
  },
  {
    sku: 'CV-CL-010', category: 'corporate-landing-kits', featured: false, isNew: false, price: 65, oldPrice: null, version: 'v2.5', accent: '#10B981', layoutStyle: 'hero-startup',
    name: 'KindRise — Nonprofit & Charity Campaign Portal',
    nameAr: 'KindRise — موقع الجمعيات الخيرية وحملات التبرع',
    stack: ['ASP.NET Core 10', 'Razor Pages', 'SQL Server', 'Tailwind'],
    license: 'Standard Commercial',
    shortEn: 'Transparent nonprofit and fundraising website with live campaign progress bars, recurring donation tiers, volunteer registration, and annual impact reports.',
    shortAr: 'موقع للجمعيات والمبادرات الخيرية بمؤشرات تقدم الحملات، والتبرع الشهري، وتسجيل المتطوعين، وتقارير الأثر.',
    featuresEn: ['Campaign goal trackers & donor recognition wall', 'One-time & monthly recurring pledge options', 'Volunteer onboarding & event shift sign-ups', 'Annual financial transparency & impact charts', 'Automated tax-deductible donation receipts'],
    featuresAr: ['مؤشرات تقدم أهداف الحملات وقائمة الداعمين', 'خيارات التبرع لمرة واحدة أو التبرع الشهري', 'بوابة تسجيل المتطوعين وفرص التطوع', 'تقارير الأثر السنوية والشفافية المالية', 'إيصالات إلكترونية فورية للتبرعات']
  },
  {
    sku: 'CV-CL-011', category: 'corporate-landing-kits', featured: false, isNew: true, price: 85, oldPrice: 105, version: 'v2.7', accent: '#06B6D4', layoutStyle: 'docs-portal',
    name: 'ShieldOps — CyberSecurity & Cloud Consulting',
    nameAr: 'ShieldOps — موقع شركات الأمن السيبراني والاستشارات السحابية',
    stack: ['Next.js 15', 'TypeScript', 'Tailwind CSS', 'MDX'],
    license: 'Extended Commercial',
    shortEn: 'Cybersecurity and DevSecOps firm website with interactive security readiness self-assessment, threat research blog, compliance matrix, and rapid incident contact.',
    shortAr: 'موقع لشركات الأمن السيبراني والسحابة يضم تقييم جاهزية أمني تفاعلي، ومدونة أبحاث، ومصفوفة امتثال.',
    featuresEn: ['Interactive 2-minute security posture quiz', 'SOC, penetration testing & cloud audit pages', 'Threat advisory & CVE research blog', 'Compliance framework badges (ISO 27001, SOC2)', 'Emergency incident response hotline banner'],
    featuresAr: ['اختبار تفاعلي سريع لتقييم الجاهزية الأمنية', 'صفحات خدمات اختبار الاختراق والأمن السحابي', 'مدونة أبحاث الثغرات والتنبيهات الأمنية', 'عرض معايير الامتثال ISO 27001 وSOC2', 'شريط استجابة طارئة للحوادث السيبرانية']
  },
  {
    sku: 'CV-CL-012', category: 'corporate-landing-kits', featured: false, isNew: false, price: 49, oldPrice: null, version: 'v2.4', accent: '#6366F1', layoutStyle: 'hero-startup',
    name: 'AppSpark — Mobile App Launch & Waitlist Kit',
    nameAr: 'AppSpark — صفحة هبوط لإطلاق تطبيقات الجوال وقوائم الانتظار',
    stack: ['Astro 5', 'Tailwind CSS', 'TypeScript', 'PWA Ready'],
    license: 'Standard Commercial',
    shortEn: 'Sleek mobile app showcase landing template with interactive iPhone/Android screen mockups, viral waitlist referral counter, App Store badges, and FAQ accordion.',
    shortAr: 'قالب إطلاق لتطبيقات الجوال مع معاينات تفاعلية لشاشات التطبيق، ونظام إحالة لقائمة الانتظار، وروابط المتاجر.',
    featuresEn: ['Interactive tabbed mobile device screen switcher', 'Referral-powered waitlist position tracker', 'App Store, Google Play & QR download modal', 'Customer testimonials & press logo strip', 'Sub-second LCP performance out of the box'],
    featuresAr: ['عارض تفاعلي متبدل لشاشات تطبيق الجوال', 'عداد ترتيب قائمة الانتظار مع نظام الإحالة', 'روابط المتاجر ورمز QR للتحميل المباشر', 'شريط تقييمات المستخدمين والصحافة', 'أداء فائق السرعة في مؤشرات الويب']
  },
  {
    sku: 'CV-CL-013', category: 'corporate-landing-kits', featured: false, isNew: false, price: 59, oldPrice: null, version: 'v2.2', accent: '#EA580C', layoutStyle: 'agency-showcase',
    name: 'SaffronTable — Fine Dining & Restaurant Website',
    nameAr: 'SaffronTable — موقع للمطاعم الفاخرة وقوائم الطعام والحجز',
    stack: ['Vue 3', 'Nuxt 3', 'Tailwind CSS', 'i18n'],
    license: 'Standard Commercial',
    shortEn: 'Atmospheric restaurant and culinary website with dietary-filtered interactive menus, table reservation widget, private dining inquiry, and chef tasting showcase.',
    shortAr: 'موقع أنيق للمطاعم يضم قائمة طعام تفاعلية مصنفة حسب الحساسية، وحجز الطاولات، وقسم الضيافة الخاصة.',
    featuresEn: ['Interactive menu with allergen & vegan filters', 'Instant table reservation & party-size picker', 'Private dining & catering inquiry workflow', 'Multi-location hours, map & valet details', 'Bilingual EN/AR menu toggle for hospitality'],
    featuresAr: ['قائمة طعام تفاعلية بفلاتر الحساسية والخيارات النباتية', 'حجز فوري للطاولات وتحديد عدد الضيوف', 'نموذج طلبات الولائم والضيافة الخاصة', 'معلومات الفروع وساعات العمل والخريطة', 'تبديل فوري للقائمة بين العربية والإنجليزية']
  },
  {
    sku: 'CV-CL-014', category: 'corporate-landing-kits', featured: false, isNew: false, price: 45, oldPrice: null, version: 'v2.0', accent: '#F43F5E', layoutStyle: 'dev-portfolio',
    name: 'LensGrid — Photography & Visual Gallery Site',
    nameAr: 'LensGrid — موقع ومعرض أعمال للمصورين وصناع المحتوى البصري',
    stack: ['Astro 5', 'Tailwind CSS', 'Lightbox', 'TypeScript'],
    license: 'Standard Commercial',
    shortEn: 'Visual-first portfolio for photographers and filmmakers with masonry galleries, keyboard lightbox, password-protected client proofing albums, and booking packages.',
    shortAr: 'معرض بصري للمصورين وصناع الفيديو بتخطيط شبكي، وعارض صور مكبّر، وألبومات محمية للعملاء، وباقات التصوير.',
    featuresEn: ['Responsive masonry grid with high-DPI srcset', 'Keyboard-friendly fullscreen gallery lightbox', 'Password-protected client proofing albums', 'Transparent wedding/commercial pricing cards', 'EXIF camera metadata display toggle'],
    featuresAr: ['شبكة صور مرنة عالية الدقة ومتجاوبة', 'عارض صور بملء الشاشة مع دعم لوحة المفاتيح', 'ألبومات خاصة محمية بكلمة مرور لاختيار العملاء', 'بطاقات باقات وأسعار واضحة لجلسات التصوير', 'إمكانية عرض بيانات الكاميرا والعدسة EXIF']
  },
  {
    sku: 'CV-CL-015', category: 'corporate-landing-kits', featured: false, isNew: true, price: 69, oldPrice: 85, version: 'v2.5', accent: '#7C3AED', layoutStyle: 'event-tickets',
    name: 'SummitOS — Tech Conference & Event Website',
    nameAr: 'SummitOS — موقع المؤتمرات التقنية وجداول الفعاليات',
    stack: ['Next.js 15', 'TypeScript', 'Tailwind CSS', 'ICS Export'],
    license: 'Standard Commercial',
    shortEn: 'Complete conference and summit website with multi-track interactive schedule, speaker lineup modals, sponsor tiers, CFP submission form, and calendar ICS export.',
    shortAr: 'موقع متكامل للمؤتمرات والقمم التقنية بجدول جلسات متعدد المسارات، وملفات المتحدثين، ونموذج الرعاة والمتحدثين.',
    featuresEn: ['Multi-day & multi-track filterable agenda', 'Add-to-Calendar (.ics) button for every talk', 'Speaker profiles with social & talk links', 'Sponsor tiers showcase & Call-for-Papers form', 'Live countdown timer & venue travel guide'],
    featuresAr: ['جدول جلسات متعدد الأيام والمسارات قابل للتصفية', 'زر إضافة أي جلسة للتقويم بصيغة ICS', 'ملفات المتحدثين مع روابط الجلسات والحسابات', 'عرض فئات الرعاة ونموذج التقديم كمتحدث', 'مؤقت عد تنازلي ودليل الموقع والسفر']
  }
];

const products = rawProducts.map((p, idx) => {
  const slug = p.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return {
    index: idx + 1,
    sku: p.sku,
    slug,
    category: p.category,
    name: p.name,
    nameAr: p.nameAr,
    stack: p.stack,
    version: p.version,
    license: p.license,
    price: p.price,
    oldPrice: p.oldPrice,
    featured: p.featured,
    isNew: p.isNew,
    accent: p.accent,
    layoutStyle: p.layoutStyle,
    demoUrl: `https://demo.codevault.dev/${slug}`,
    image: `images/${p.sku}.png`,
    shortDescriptionEn: p.shortEn,
    shortDescriptionAr: p.shortAr,
    featuresEn: p.featuresEn,
    featuresAr: p.featuresAr
  };
});

// Sanity assertions
const counts = {};
for (const p of products) counts[p.category] = (counts[p.category] || 0) + 1;
if (products.length !== 60) throw new Error(`Expected 60 products, got ${products.length}`);
for (const c of categories) {
  if (counts[c.slug] !== 15) throw new Error(`Category ${c.slug} expected 15 products, got ${counts[c.slug]}`);
}

const catalog = {
  brand: 'CodeVault',
  brandAr: 'كود فولت',
  currency: 'USD',
  categories,
  products
};

fs.writeFileSync(path.join(outDir, 'catalog.json'), JSON.stringify(catalog, null, 2), 'utf8');
console.log(`Generated store-data/catalog.json with ${categories.length} categories and ${products.length} scripts.`);
console.log('Category counts:', counts);

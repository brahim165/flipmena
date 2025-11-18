
import type { User, Listing, Review, WebsiteSettings, Page, Notification, Offer, ContactSubmission } from '../types';
import { EscrowStatus } from '../types';

export const pagesData: Page[] = [
    {
        id: 'page-1',
        slug: 'about-us',
        title: 'من نحن',
        content: `
            <h2 class="text-2xl font-bold mb-4">قصتنا</h2>
            <p class="mb-4">تأسست فليب مينا بهدف واحد: إنشاء سوق آمن وموثوق وسهل الاستخدام للمبدعين والمستثمرين في العالم العربي لشراء وبيع الأصول الرقمية. لقد لاحظنا فجوة في السوق لمنصة تفهم الاحتياجات الفريدة لمنطقتنا، مع التركيز على اللغة العربية والدعم المحلي ونظام الضمان القوي.</p>
            <p>فريقنا مكون من رواد أعمال ومطورين وخبراء في التسويق الرقمي، وكلنا شغوفون بمساعدة الآخرين على تحقيق النجاح في الاقتصاد الرقمي.</p>
        `,
        createdAt: '2023-01-15T10:00:00Z',
        updatedAt: '2023-01-15T10:00:00Z',
    },
    {
        id: 'page-2',
        slug: 'privacy-policy',
        title: 'سياسة الخصوصية',
        content: `
            <h2 class="text-2xl font-bold mb-4">مقدمة</h2>
            <p class="mb-4">خصوصيتك مهمة بالنسبة لنا في فليب مينا. توضح سياسة الخصوصية هذه كيفية جمع معلوماتك الشخصية واستخدامها ومشاركتها عند زيارتك أو إجراء عملية شراء من موقعنا.</p>
            <h2 class="text-2xl font-bold mt-6 mb-4">المعلومات التي نجمعها</h2>
            <p>عندما تزور الموقع، نقوم تلقائيًا بجمع معلومات معينة حول جهازك، بما في ذلك معلومات حول متصفح الويب الخاص بك وعنوان IP والمنطقة الزمنية وبعض ملفات تعريف الارتباط المثبتة على جهازك.</p>
        `,
        createdAt: '2023-01-10T12:00:00Z',
        updatedAt: '2023-01-10T12:00:00Z',
    },
];

export const usersData: User[] = [
    { id: 'user-1', name: 'أحمد محمود', email: 'ahmed@example.com', avatar: 'https://i.pravatar.cc/150?u=user-1', role: 'admin', status: 'active' },
    { id: 'user-2', name: 'فاطمة الزهراء', email: 'fatima@example.com', avatar: 'https://i.pravatar.cc/150?u=user-2', status: 'active' },
    { id: 'user-3', name: 'خالد بن الوليد', email: 'khalid@example.com', avatar: 'https://i.pravatar.cc/150?u=user-3', status: 'active' },
];

export const reviewsData: { [listingId: string]: Review[] } = {
    'listing-4': [
        {
            id: 'review-1',
            author: { id: 'user-1', name: 'أحمد محمود', avatar: 'https://i.pravatar.cc/150?u=user-1' },
            rating: 5,
            comment: 'تجربة شراء ممتازة! البائع كان متعاوناً جداً والموقع أفضل مما توقعت. أنصح بالتعامل معه.',
            createdAt: '2023-11-20T14:00:00Z',
        },
    ],
};

export const notificationsData: Notification[] = [
    {
        id: 'notif-1',
        userId: 'user-1', // Admin
        text: 'مستخدم جديد سجل: خالد بن الوليد',
        link: '/admin/users',
        isRead: false,
        createdAt: '2023-11-25T10:00:00Z'
    },
    {
        id: 'notif-2',
        userId: 'user-2', // Seller of a completed deal
        text: 'اكتملت عملية بيع "متجر إلكتروني لبيع العطور" بنجاح!',
        link: '/dashboard',
        isRead: true,
        createdAt: '2023-11-24T15:30:00Z'
    }
];

export const contactSubmissionsData: ContactSubmission[] = [
    {
        id: 'sub-1',
        name: 'مستثمر مهتم',
        email: 'investor@example.com',
        subject: 'استفسار عن فرصة استثمارية',
        message: 'مرحباً، لقد اطلعت على موقعكم وأنا مهتم جدًا بمعرفة المزيد عن فرص الاستثمار في بعض المواقع المعروضة. هل يمكنكم تزويدي بتفاصيل إضافية؟',
        isRead: false,
        createdAt: '2023-11-29T09:00:00Z',
    },
    {
        id: 'sub-2',
        name: 'علي حسن',
        email: 'ali.hassan@example.com',
        subject: 'مشكلة في إضافة موقعي',
        message: 'أواجه صعوبة في مرحلة إثبات ملكية النطاق. هل يمكنكم مساعدتي؟',
        isRead: true,
        createdAt: '2023-11-28T14:30:00Z',
    }
];

export const websiteSettingsData: WebsiteSettings = {
  siteName: 'Flip Mena - فليب مينا',
  siteDescription: 'An Arabic marketplace for buying and selling WordPress websites, featuring secure escrow, domain verification, and user dashboards. Designed with a clean, modern, RTL-first interface.',
  contactEmail: 'contact@flipmena.com',
  socialLinks: {
    facebook: 'https://facebook.com/flipmena',
    twitter: 'https://twitter.com/flipmena',
    linkedin: 'https://linkedin.com/company/flipmena'
  },
  appearance: {
    primaryColor: '#2563eb', // Equivalent to brand-blue-600
    fontFamily: 'Noto Kufi Arabic',
    baseFontSize: 16,
    logoUrl: '',
    headerBgColor: '#f8fafc',
    footerBgColor: '#172554', // Equivalent to brand-blue-950
    menuItems: [
      { id: 'menu-1', label: 'الرئيسية', link: '/' },
      { id: 'menu-2', label: 'استعراض المواقع', link: '/listings' },
      { id: 'menu-3', label: 'حاسبة التقييم', link: '/valuation' },
      { id: 'menu-4', label: 'الأسعار', link: '/pricing' },
      { id: 'menu-5', label: 'المدونة', link: '/blog' },
    ]
  }
};

export const listingsData: Listing[] = [
    {
        id: 'listing-1',
        title: 'موقع إخباري WordPress متكامل',
        description: 'موقع إخباري احترافي مبني على WordPress مع تصميم عصري وسريع. يأتي مع 50 مقالة حصرية ومحسن لمحركات البحث SEO. فرصة ممتازة للبدء في مجال الإعلام الرقمي.',
        price: 2500,
        category: 'أخبار ومجلات',
        imageUrls: ['https://picsum.photos/seed/news/800/600', 'https://picsum.photos/seed/news2/800/600'],
        seller: usersData[0],
        isVerified: true,
        location: 'الإمارات',
        siteAge: 24,
        stats: {
            monthlyRevenue: 150,
            monthlyVisitors: 12000,
            profitMargin: 75,
            profitMultiple: 16.7,
            revenueMultiple: 1.5,
        },
        verifications: {
            googleAnalytics: true,
        },
        createdAt: '2023-10-10T10:00:00Z',
        details: {
            performanceOverview: 'الموقع يظهر نموًا ثابتًا في عدد الزوار بنسبة 10% شهريًا على مدار الـ 6 أشهر الماضية. أداء سريع مع درجة 90+ على PageSpeed Insights.',
            revenueAndExpenses: 'الإيرادات تأتي بشكل أساسي من إعلانات Google AdSense. المصروفات الشهرية لا تتجاوز 20$ وتشمل الاستضافة فقط.',
            monetizationMethods: 'حالياً يتم تحقيق الدخل من AdSense فقط. هناك فرصة كبيرة لإضافة روابط تسويق بالعمولة (Affiliate) لمنتجات تقنية لزيادة الأرباح.',
            whatYouGet: 'تشمل الصفقة النطاق، جميع ملفات الموقع وقاعدة البيانات، حسابات التواصل الاجتماعي المرتبطة بالموقع، وقائمة بريدية تحتوي على 500 مشترك.',
        },
        offers: [
            { id: 'offer-1', buyer: usersData[2], amount: 2200, status: 'pending', createdAt: '2023-11-28T10:00:00Z' },
            { id: 'offer-2', buyer: usersData[1], amount: 2000, status: 'declined', createdAt: '2023-11-27T15:00:00Z' },
        ]
    },
    {
        id: 'listing-2',
        title: 'متجر إلكتروني WooCommerce لبيع الملابس',
        description: 'متجر إلكتروني أنيق يستخدم WooCommerce، مصمم خصيصاً لبيع الملابس والأزياء. يحتوي على صفحات المنتجات، عربة التسوق، ونظام دفع متكامل. جاهز لإضافة منتجاتك والبدء في البيع.',
        price: 3200,
        category: 'تجارة إلكترونية',
        imageUrls: ['https://picsum.photos/seed/fashion/800/600', 'https://picsum.photos/seed/fashion2/800/600', 'https://picsum.photos/seed/fashion3/800/600'],
        seller: usersData[1],
        isVerified: true,
        location: 'السعودية',
        siteAge: 14,
        stats: {
            monthlyRevenue: 450,
            monthlyVisitors: 8500,
            profitMargin: 60,
            profitMultiple: 7.1,
            revenueMultiple: 0.8,
        },
        verifications: {
            googleAnalytics: true,
            shopify: true,
        },
        createdAt: '2023-10-12T12:30:00Z',
    },
    {
        id: 'listing-3',
        title: 'مدونة تقنية متخصصة في الذكاء الاصطناعي',
        description: 'مدونة ذات محتوى قيم حول أحدث تطورات الذكاء الاصطناعي. تصميم جذاب وسريع الاستجابة. فرصة للمهتمين بالتقنية لبناء جمهور والتوسع.',
        price: 1800,
        category: 'مدونات',
        imageUrls: ['https://picsum.photos/seed/tech/800/600'],
        seller: usersData[0],
        isVerified: false,
        location: 'مصر',
        siteAge: 36,
        stats: {
            monthlyRevenue: 50,
            monthlyVisitors: 25000,
            profitMargin: 90,
            profitMultiple: 36,
            revenueMultiple: 2.1,
        },
        createdAt: '2023-10-05T15:00:00Z',
    },
    {
        id: 'listing-4',
        title: 'موقع شركة مقاولات وبناء',
        description: 'موقع تعريفي احترافي لشركة مقاولات. يتضمن معرض أعمال، صفحة خدمات، ونماذج تواصل. تصميم يعكس الثقة والاحترافية.',
        price: 1500,
        category: 'شركات',
        imageUrls: ['https://picsum.photos/seed/business/800/600', 'https://picsum.photos/seed/business2/800/600'],
        seller: usersData[2],
        isVerified: true,
        location: 'الكويت',
        siteAge: 8,
        stats: {
            monthlyRevenue: 0,
            monthlyVisitors: 3000,
            profitMargin: 0,
            profitMultiple: 0,
            revenueMultiple: 0,
        },
        verifications: {},
        createdAt: '2023-10-11T09:00:00Z',
        escrow: {
            status: EscrowStatus.COMPLETED,
            buyerId: 'user-1',
        }
    }
];
    
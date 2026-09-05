/**
 * Realistic catalogue content for Baro Academy.
 * Text is written in the mix of Somali and English used across the platform.
 */

export type SeedLesson = {
  title: string;
  section: string;
  durationMin: number;
  isPreview?: boolean;
  content: string;
  resources?: { name: string; url: string; size: string }[];
};

export type SeedQuestion = {
  prompt: string;
  explanation: string;
  answers: { text: string; correct?: boolean }[];
};

export type SeedQuiz = {
  title: string;
  description: string;
  passingScore: number;
  /** Index of the lesson this quiz is attached to. */
  afterLesson: number;
  questions: SeedQuestion[];
};

export type SeedCourse = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  instructor: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  language: 'so' | 'en';
  price: number;
  compareAtPrice?: number;
  featured?: boolean;
  tags: string[];
  requirements: string[];
  outcomes: string[];
  lessons: SeedLesson[];
  quizzes: SeedQuiz[];
};

export const categories = [
  {
    slug: 'web-development',
    name: 'Web Development',
    nameSo: 'Horumarinta Websaydhka',
    nameAr: 'تطوير الويب',
    description: 'Build websites and web applications from scratch with HTML, CSS, JavaScript and React.',
    color: '#1f47e0',
  },
  {
    slug: 'graphic-design',
    name: 'Graphic Design',
    nameSo: 'Naqshadeynta Farshaxanka',
    nameAr: 'التصميم الجرافيكي',
    description: 'Logos, brand identity, social media graphics and print design that clients pay for.',
    color: '#7c3aed',
  },
  {
    slug: 'digital-marketing',
    name: 'Digital Marketing',
    nameSo: 'Suuq-geynta Dijitaalka',
    nameAr: 'التسويق الرقمي',
    description: 'Grow a business online with social media, ads, content and analytics.',
    color: '#ea580c',
  },
  {
    slug: 'english-language',
    name: 'English Language',
    nameSo: 'Luqadda Ingiriisiga',
    nameAr: 'اللغة الإنجليزية',
    description: 'Speak, write and understand English confidently for work and study.',
    color: '#059669',
  },
  {
    slug: 'computer-skills',
    name: 'Computer Skills',
    nameSo: 'Xirfadaha Kombiyuutarka',
    nameAr: 'مهارات الحاسوب',
    description: 'The everyday computer, internet and office skills every job asks for.',
    color: '#0369a1',
  },
  {
    slug: 'business',
    name: 'Business',
    nameSo: 'Ganacsiga',
    nameAr: 'الأعمال',
    description: 'Start, run and grow a small business in the Somali market.',
    color: '#b45309',
  },
  {
    slug: 'programming',
    name: 'Programming',
    nameSo: 'Barnaamij-samaynta',
    nameAr: 'البرمجة',
    description: 'Programming foundations with Python, problem solving and real projects.',
    color: '#0f766e',
  },
  {
    slug: 'ui-ux-design',
    name: 'UI/UX Design',
    nameSo: 'Naqshadeynta UI/UX',
    nameAr: 'تصميم واجهات وتجربة المستخدم',
    description: 'Research, wireframes, design systems and prototypes for products people understand.',
    color: '#db2777',
  },
  {
    slug: 'seo',
    name: 'SEO',
    nameSo: 'SEO — Raadinta Google',
    nameAr: 'تحسين محركات البحث',
    description: 'Get found on Google: keywords, on-page structure, technical health and measurement.',
    color: '#0891b2',
  },
];

export const instructors = [
  {
    email: 'cabdiraxman@baroacademy.so',
    name: 'Cabdiraxmaan Xasan',
    slug: 'cabdiraxmaan-xasan',
    headline: 'Senior Web Developer · 9 years building for African startups',
    bio: 'Cabdiraxmaan waa injineer software ah oo Muqdisho ku nool. Wuxuu 9 sano ka shaqeeyay dhisidda websaydh iyo abka shirkado ku yaal Soomaaliya, Kenya iyo Imaaraadka. Wuxuu jecel yahay inuu wax u dhigo ardayda bilowga ah, isagoo tallaabo-tallaabo u qaadaya ilaa ay mashruuc dhab ah dhisaan.',
    skills: ['HTML & CSS', 'JavaScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL'],
    featured: true,
    country: 'Somalia',
  },
  {
    email: 'hodan@baroacademy.so',
    name: 'Hodan Maxamed',
    slug: 'hodan-maxamed',
    headline: 'Brand & Graphic Designer · Founder of Hodan Studio',
    bio: 'Hodan waa naqshadeeye farshaxan oo ka shaqeeyay in ka badan 120 shirkadood oo Soomaaliyeed iyo caalami ah. Waxay ku takhasustay astaanta ganacsiga (brand identity), naqshadeynta baraha bulshada iyo daabacaadda. Casharradeeda waxay diiradda saaraan shaqo dhab ah oo macmiil laga qaadan karo.',
    skills: ['Adobe Illustrator', 'Photoshop', 'Figma', 'Brand identity', 'Typography', 'Print design'],
    featured: true,
    country: 'Somalia',
  },
  {
    email: 'yuusuf@baroacademy.so',
    name: 'Yuusuf Cali Nuur',
    slug: 'yuusuf-cali-nuur',
    headline: 'Digital Marketing Lead · Growth for local brands',
    bio: 'Yuusuf wuxuu maamulaa suuq-geynta dijitaalka ah ee shirkado ku sugan Muqdisho iyo Hargeysa. Wuxuu ku khibrad leeyahay Facebook iyo Instagram ads, content strategy iyo cabbiraadda natiijooyinka (analytics).',
    skills: ['Meta Ads', 'Content strategy', 'SEO', 'Google Analytics', 'Copywriting'],
    featured: true,
    country: 'Somalia',
  },
  {
    email: 'sagal@baroacademy.so',
    name: 'Sagal Ibraahim',
    slug: 'sagal-ibraahim',
    headline: 'English Language Teacher · CELTA certified',
    bio: 'Sagal waa macallimad Ingiriisi ah oo 7 sano wax ka dhigtay dugsiyo iyo machadyo Hargeysa iyo Nairobi. Habkeeda wuxuu ku saleysan yahay hadal-ku-dhaqan (speaking practice) iyo erayo shaqo la isticmaalo.',
    skills: ['Speaking practice', 'Business English', 'IELTS preparation', 'Grammar', 'Pronunciation'],
    featured: true,
    country: 'Somaliland',
  },
  {
    email: 'ilyas@baroacademy.so',
    name: 'Ilyaas Warsame',
    slug: 'ilyaas-warsame',
    headline: 'IT Trainer & Data Analyst',
    bio: 'Ilyaas wuxuu tababaraa xirfadaha kombiyuutarka iyo xogta. Wuxuu ka shaqeeyay hay’ado samafal iyo bangiyo, isagoo caawiyay shaqaale badan inay bartaan Excel, internetka iyo amniga dijitaalka.',
    skills: ['Microsoft Excel', 'Word & PowerPoint', 'Data analysis', 'Digital safety', 'Google Workspace'],
    country: 'Somalia',
  },
  {
    email: 'khadra@baroacademy.so',
    name: 'Khadra Cabdullaahi',
    slug: 'khadra-cabdullaahi',
    headline: 'Business Coach · SME advisor',
    bio: 'Khadra waxay ka caawisaa ganacsatada yaryar inay qorsheeyaan, xisaabtaan oo kordhiyaan ganacsigooda. Waxay la shaqeysay in ka badan 300 ganacsi oo yar yar oo ku yaal Muqdisho, Baydhabo iyo Boosaaso.',
    skills: ['Business planning', 'Bookkeeping', 'Pricing', 'Customer service', 'Fundraising'],
    country: 'Somalia',
  },
];

export const students = [
  { email: 'amina@example.com', name: 'Amina Yuusuf', country: 'Somalia' },
  { email: 'maxamed@example.com', name: 'Maxamed Cabdi', country: 'Somalia' },
  { email: 'faduma@example.com', name: 'Faduma Cali', country: 'Kenya' },
  { email: 'liibaan@example.com', name: 'Liibaan Axmed', country: 'Somalia' },
  { email: 'nasteexo@example.com', name: 'Nasteexo Jaamac', country: 'Somaliland' },
  { email: 'cabdullahi@example.com', name: 'Cabdullaahi Siciid', country: 'Ethiopia' },
  { email: 'ubax@example.com', name: 'Ubax Maxamuud', country: 'Somalia' },
  { email: 'ahmed@example.com', name: 'Axmed Ismaaciil', country: 'United Kingdom' },
  { email: 'zamzam@example.com', name: 'Zamzam Cabdiraxmaan', country: 'Sweden' },
  { email: 'guled@example.com', name: 'Guuleed Faarax', country: 'Somalia' },
];

import type { SeedCourse } from './seed-data';

export const courses: SeedCourse[] = [
  {
    slug: 'web-development-fundamentals',
    title: 'Web Development Fundamentals — HTML, CSS iyo JavaScript',
    subtitle: 'Ka bilow eber ilaa aad dhisto websaydh dhab ah oo shaqeeya.',
    description:
      'Koorsadani waxay kugu bareysaa saldhigga websaydh-samaynta: HTML oo qaab-dhismeedka bixiya, CSS oo muuqaalka qurxiya, iyo JavaScript oo bogga nool ka dhigta. Cashar kasta waxaa ku jira tusaalayaal la taaban karo, waxaadna dhammaadka ku dhisaysaa websaydh shaqsiyeed (portfolio) oo aad shaqo-bixiye tusi karto. Wax khibrad ah looma baahna — kaliya kombiyuutar iyo internet.',
    category: 'web-development',
    instructor: 'cabdiraxmaan-xasan',
    level: 'BEGINNER',
    language: 'so',
    price: 0,
    featured: true,
    tags: ['html', 'css', 'javascript', 'frontend', 'web development'],
    requirements: [
      'Kombiyuutar (Windows, Mac ama Linux) iyo internet xasilloon.',
      'Aqoon aasaasi ah oo ku saabsan isticmaalka kombiyuutarka.',
      'Ma jirto software lacag ah oo loo baahan yahay — dhammaan qalabku waa bilaash.',
    ],
    outcomes: [
      'Dhis bog websaydh oo dhammaystiran adigoo isticmaalaya HTML iyo CSS.',
      'Fahan sida CSS Flexbox iyo Grid loo isticmaalo naqshadeynta.',
      'Ka dhig websaydhkaaga mid u shaqeeya taleefanka iyo kombiyuutarka (responsive).',
      'Qor JavaScript aasaasi ah oo ficil ku dara boggaaga.',
      'U geli mashruucaaga internetka si uu qof kastaa u arko.',
    ],
    lessons: [
      {
        title: 'Soo dhawoow — sida koorsadu u shaqeyso',
        section: 'Bilowga',
        durationMin: 6,
        isPreview: true,
        content:
          'Casharkan waxaan ku sharxayaa waxa aad koorsada ka baran doonto, sida loo isticmaalo madasha, iyo mashruuca aad dhammaadka dhisi doonto.\n\nWaxaad u baahan tahay:\n- Kombiyuutar iyo internet\n- Browser (Google Chrome ama Firefox)\n- Tafatire koodh — waxaan isticmaaleynaa Visual Studio Code oo bilaash ah\n\nTalo: cashar kasta ka dib, isku day inaad koodhka gacantaada ku qorto. Wax barashadu waxay ku timaadaa samaynta, ma aha daawashada oo keliya.',
        resources: [{ name: 'Course roadmap (PDF)', url: '/resources/web-dev-roadmap.txt', size: '32 KB' }],
      },
      {
        title: 'Sida internetku u shaqeeyo iyo waxa websaydhku yahay',
        section: 'Bilowga',
        durationMin: 10,
        isPreview: true,
        content:
          'Websaydh kastaa waa faylal ku jira kombiyuutar la yiraahdo server. Marka aad qorto cinwaan sida baroacademy.so, browserkaagu wuxuu weydiiyaa server-ka faylashaas, ka dibna wuxuu kuu muujiyaa.\n\nSaddexda luqadood ee websaydhka:\n1. HTML — qaab-dhismeedka (structure): cinwaanno, qoraal, sawirro.\n2. CSS — muuqaalka (style): midabada, cabbirka, meelaynta.\n3. JavaScript — ficilka (behaviour): badhamo, foomam, wax isbeddelaya.\n\nHaddii aad guri u ekaysiiso: HTML waa darbiyada, CSS waa rinjiga iyo alaabta, JavaScript-na waa korontada iyo albaabbada furma.',
      },
      {
        title: 'Diyaarinta qalabka: VS Code iyo browserka',
        section: 'Bilowga',
        durationMin: 12,
        content:
          'Tallaabooyinka:\n\n1. Soo deji Visual Studio Code (code.visualstudio.com) oo ku rakib kombiyuutarkaaga.\n2. Abuur galka mashruuca: `baro-portfolio`.\n3. Ku dar fayl la yiraahdo `index.html`.\n4. Ku rakib extension-ka "Live Server" si aad isbeddelka isla markiiba u aragto.\n\nMarkaad `index.html` furto oo aad qorto `!` ka dibna aad taabato Tab, VS Code wuxuu kuu abuuraa qaabka HTML ee aasaasiga ah.',
      },
      {
        title: 'HTML: qaab-dhismeedka bogga',
        section: 'HTML',
        durationMin: 14,
        content:
          'Dhammaan boggaga waxay leeyihiin qaab isku mid ah:\n\n```html\n<!DOCTYPE html>\n<html lang="so">\n  <head>\n    <meta charset="utf-8" />\n    <title>Magacayga</title>\n  </head>\n  <body>\n    <h1>Salaan, waxaan ahay Amina</h1>\n    <p>Waxaan barenayaa websaydh-samaynta.</p>\n  </body>\n</html>\n```\n\n- `<head>` waxaa ku jira macluumaadka bogga (title, meta).\n- `<body>` waxaa ku jira waxa dadku arkaan.\n- `<h1>` ilaa `<h6>` waa cinwaanno; hal `<h1>` ayaa bog kasta ku filan.',
      },
      {
        title: 'Qoraal, liisas, xiriiriyeyaal iyo sawirro',
        section: 'HTML',
        durationMin: 13,
        content:
          'Astaamaha aad maalin walba isticmaalayso:\n\n- `<p>` qoraal\n- `<strong>` muhiim, `<em>` xoojin\n- `<ul>` / `<ol>` iyo `<li>` liisas\n- `<a href="https://...">` xiriiriye\n- `<img src="sawir.jpg" alt="Sharaxaad" />` sawir\n\nXusuusnow `alt` — waa muhiim dadka aragga la’ (screen readers) iyo SEO-da.',
      },
      {
        title: 'Foomam iyo tallaabooyinka isticmaalaha',
        section: 'HTML',
        durationMin: 15,
        content:
          'Foomamku waxay ururiyaan macluumaadka isticmaalaha:\n\n```html\n<form action="/api/contact" method="post">\n  <label for="email">Iimayl</label>\n  <input id="email" name="email" type="email" required />\n  <button type="submit">Dir</button>\n</form>\n```\n\nHubi in `label` mid kasta uu leeyahay `for` ku xiran `id`-ga input-ka — taasi waxay ka dhigaysaa foomka mid la heli karo (accessible).',
      },
      {
        title: 'CSS: midabo, far iyo boos',
        section: 'CSS',
        durationMin: 16,
        content:
          'CSS waxay isku xirtaa xulasho (selector) iyo hanti (property):\n\n```css\nbody {\n  font-family: system-ui, sans-serif;\n  color: #111827;\n  line-height: 1.6;\n}\n\n.btn {\n  background: #1f47e0;\n  color: #fff;\n  padding: 12px 20px;\n  border-radius: 12px;\n}\n```\n\nQaababka xulashada: `p` (astaan), `.btn` (class), `#main` (id). Isticmaal class-ka inta badan.',
      },
      {
        title: 'Flexbox iyo Grid — habaynta bogga',
        section: 'CSS',
        durationMin: 18,
        content:
          'Flexbox waxay u wanaagsan tahay hal xariiq (row ama column):\n\n```css\n.nav { display: flex; gap: 16px; align-items: center; justify-content: space-between; }\n```\n\nGrid waxay u wanaagsan tahay laba cabbir (rows + columns):\n\n```css\n.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }\n```\n\nTalo: bilow Flexbox; u gudub Grid marka aad u baahato safaf iyo tiirar isku mar.',
      },
      {
        title: 'Responsive design — taleefan, tablet, kombiyuutar',
        section: 'CSS',
        durationMin: 15,
        content:
          'In ka badan 80% ardaydeenna waxay isticmaalaan taleefan. Sidaa darteed ka bilow taleefanka (mobile-first):\n\n```css\n.cards { display: grid; grid-template-columns: 1fr; gap: 16px; }\n\n@media (min-width: 640px) {\n  .cards { grid-template-columns: repeat(2, 1fr); }\n}\n\n@media (min-width: 1024px) {\n  .cards { grid-template-columns: repeat(3, 1fr); }\n}\n```\n\nHubi sidoo kale in `<meta name="viewport" content="width=device-width, initial-scale=1" />` uu ku jiro `<head>`.',
      },
      {
        title: 'JavaScript: doorsoomayaal iyo hawlo',
        section: 'JavaScript',
        durationMin: 17,
        content:
          '```js\nconst magac = "Amina";      // ma beddelmo\nlet tirada = 3;              // wuu beddelmi karaa\n\nfunction salaan(qof) {\n  return `Salaan, ${qof}!`;\n}\n\nconsole.log(salaan(magac)); // Salaan, Amina!\n```\n\nIsticmaal `const` marka hore; u beddel `let` kaliya haddii qiimuhu isbeddelayo. `var` ha isticmaalin koodh cusub.',
      },
      {
        title: 'DOM iyo dhacdooyinka (events)',
        section: 'JavaScript',
        durationMin: 16,
        content:
          'JavaScript waxay wax ka beddeli kartaa bogga iyada oo la isticmaalayo DOM:\n\n```js\nconst badhan = document.querySelector("#menu-btn");\nconst liis = document.querySelector("#menu");\n\nbadhan.addEventListener("click", () => {\n  liis.classList.toggle("open");\n});\n```\n\nTani waa sida menu-ga taleefanku u shaqeeyo websaydh kasta oo casri ah.',
      },
      {
        title: 'Mashruuca: dhis portfolio-gaaga oo internetka gali',
        section: 'Mashruuca',
        durationMin: 22,
        content:
          'Hadda isku dar wax kasta oo aad barteen:\n\n1. Qaybta hero: magacaaga, xirfaddaada, sawir.\n2. Qaybta "Waxaan sameeyaa": saddex kaarar oo Grid ah.\n3. Qaybta mashaariicda: laba tusaale.\n4. Foomka xiriirka.\n5. Footer leh baraha bulshada.\n\nMarka aad dhammayso, ku dir GitHub, ka dibna ku daabac Netlify ama Vercel (labaduba bilaash). Xiriiriyaha kaga qor CV-gaaga.',
        resources: [
          { name: 'Portfolio starter files', url: '/resources/portfolio-starter.txt', size: '18 KB' },
          { name: 'Deployment checklist', url: '/resources/deploy-checklist.txt', size: '9 KB' },
        ],
      },
    ],
    quizzes: [
      {
        title: 'Imtixaanka HTML',
        description: 'Hubi fahamkaaga qaab-dhismeedka HTML ka hor inta aanad u gudbin CSS.',
        passingScore: 70,
        afterLesson: 5,
        questions: [
          {
            prompt: 'Astaanta (tag) kee ayaa qeexaysa cinwaanka ugu weyn ee bogga?',
            explanation: '<h1> waa cinwaanka ugu sarreeya. Bog kasta hal <h1> ayaa ku filan.',
            answers: [
              { text: '<h1>', correct: true },
              { text: '<head>' },
              { text: '<title>' },
              { text: '<header>' },
            ],
          },
          {
            prompt: 'Sifada (attribute) kee ayaa sawir sharaxaad u siisa dadka isticmaala screen reader?',
            explanation: 'alt waxay bixisaa qoraal beddel ah, waana muhiim helitaanka (accessibility) iyo SEO-da.',
            answers: [
              { text: 'title' },
              { text: 'alt', correct: true },
              { text: 'src' },
              { text: 'caption' },
            ],
          },
          {
            prompt: 'Xaggee lagu qoraa macluumaadka bogga sida <title> iyo <meta>?',
            explanation: '<head> waxay xanbaarsan tahay macluumaadka bogga; <body> waxaa ku jira waxa la arko.',
            answers: [
              { text: '<body> gudihiisa' },
              { text: '<footer> gudihiisa' },
              { text: '<head> gudihiisa', correct: true },
              { text: '<script> gudihiisa' },
            ],
          },
          {
            prompt: 'Foomka <label for="email"> maxaa uu ku xiran yahay?',
            explanation: 'for-ka label-ka wuxuu la mid noqonayaa id-ga input-ka, taasoo isku xirta labada.',
            answers: [
              { text: 'name-ka input-ka' },
              { text: 'id-ga input-ka', correct: true },
              { text: 'class-ka foomka' },
              { text: 'type-ka input-ka' },
            ],
          },
        ],
      },
      {
        title: 'Imtixaanka CSS iyo JavaScript',
        description: 'Su’aalo ku saabsan naqshadeynta iyo ficilka bogga.',
        passingScore: 70,
        afterLesson: 10,
        questions: [
          {
            prompt: 'Sida ugu fudud ee lagu abuuro saf (row) leh kala fogaansho waa?',
            explanation: 'display: flex oo lala socodsiiyo gap ayaa ah habka casriga ah ee saf loo sameeyo.',
            answers: [
              { text: 'float: left' },
              { text: 'display: flex; gap: 16px;', correct: true },
              { text: 'position: absolute' },
              { text: 'display: inline' },
            ],
          },
          {
            prompt: 'Media query-ga @media (min-width: 640px) goorma ayuu shaqeeyaa?',
            explanation: 'min-width waxay ka shaqeysaa marka shaashaddu tahay 640px ama ka weyn — sidaa darteed waa mobile-first.',
            answers: [
              { text: 'Marka shaashaddu ka yar tahay 640px' },
              { text: 'Marka shaashaddu tahay 640px ama ka weyn', correct: true },
              { text: 'Kaliya marka la daabacayo' },
              { text: 'Kaliya taleefanka' },
            ],
          },
          {
            prompt: 'Kee ayaa habka saxda ah ee lagu dhegeysto guji (click)?',
            explanation: 'addEventListener waa habka casriga ah ee dhacdooyinka loo dhegeysto.',
            answers: [
              { text: 'element.addEventListener("click", fn)', correct: true },
              { text: 'element.onClickListener(fn)' },
              { text: 'element.click.listen(fn)' },
              { text: 'document.listen("click", fn)' },
            ],
          },
          {
            prompt: 'Doorsoome kee ayaan la beddeli karin ka dib marka la qeexo?',
            explanation: 'const lagama beddeli karo qiimaha; let waa la beddeli karaa.',
            answers: [
              { text: 'let' },
              { text: 'var' },
              { text: 'const', correct: true },
              { text: 'function' },
            ],
          },
          {
            prompt: 'Maxay tahay ujeedka meta viewport?',
            explanation: 'Waxay u sheegaysaa browserka taleefanka inuu boggu la jaanqaado ballaca qalabka.',
            answers: [
              { text: 'Inay kordhiso xawaaraha bogga' },
              { text: 'Inay boggu si sax ah ugu muuqdo taleefanka', correct: true },
              { text: 'Inay midabada beddesho' },
              { text: 'Inay JavaScript-ka xakameyso' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'react-nextjs-professional',
    title: 'React & Next.js: Build Production Web Apps',
    subtitle: 'Move from static pages to real applications with components, routing and a database.',
    description:
      'A practical, project-driven course for developers who already know HTML, CSS and JavaScript. You will learn React components and state, then Next.js routing, server components, API routes and database access with Prisma. By the end you will have built and deployed a full course-booking application with authentication.',
    category: 'web-development',
    instructor: 'cabdiraxmaan-xasan',
    level: 'INTERMEDIATE',
    language: 'en',
    price: 2900,
    compareAtPrice: 4900,
    featured: true,
    tags: ['react', 'nextjs', 'typescript', 'prisma', 'fullstack'],
    requirements: [
      'Comfortable with HTML, CSS and basic JavaScript (variables, functions, arrays).',
      'Node.js 18+ installed on your computer.',
      'A GitHub account for deploying your project.',
    ],
    outcomes: [
      'Think in components and manage state with React hooks.',
      'Build pages, layouts and dynamic routes with the Next.js App Router.',
      'Fetch and mutate data with server components and server actions.',
      'Model data with Prisma and PostgreSQL.',
      'Add authentication, protect routes and deploy to production.',
    ],
    lessons: [
      {
        title: 'What we are building',
        section: 'Getting started',
        durationMin: 8,
        isPreview: true,
        content:
          'We build "SkillBook", a small course-booking app: a public catalogue, a detail page, sign-in, and a private dashboard where a user sees their bookings.\n\nStack: Next.js (App Router), TypeScript, Prisma, PostgreSQL, Tailwind CSS. Every lesson ends with a commit you can compare against the reference repository.',
      },
      {
        title: 'Thinking in components',
        section: 'React core',
        durationMin: 14,
        isPreview: true,
        content:
          'A component is a function that returns markup:\n\n```tsx\nfunction CourseCard({ title, price }: { title: string; price: number }) {\n  return (\n    <article className="card">\n      <h3>{title}</h3>\n      <p>{price === 0 ? "Free" : `$${price / 100}`}</p>\n    </article>\n  );\n}\n```\n\nRules that keep components healthy:\n1. One clear responsibility per component.\n2. Data comes in through props; events go out through callbacks.\n3. Keep components small enough to read on one screen.',
      },
      {
        title: 'State, effects and the rules of hooks',
        section: 'React core',
        durationMin: 18,
        content:
          '`useState` stores values that change; `useEffect` synchronises with something outside React.\n\n```tsx\nconst [query, setQuery] = useState("");\nconst [results, setResults] = useState<Course[]>([]);\n\nuseEffect(() => {\n  const id = setTimeout(async () => {\n    const res = await fetch(`/api/courses?q=${query}`);\n    setResults(await res.json());\n  }, 300);\n  return () => clearTimeout(id);\n}, [query]);\n```\n\nHooks must be called at the top level of a component — never inside a condition or loop.',
      },
      {
        title: 'Next.js App Router: pages, layouts and links',
        section: 'Next.js',
        durationMin: 16,
        content:
          'Files inside `app/` become routes:\n\n- `app/page.tsx` → `/`\n- `app/courses/page.tsx` → `/courses`\n- `app/courses/[slug]/page.tsx` → `/courses/react-basics`\n- `app/layout.tsx` wraps everything with shared UI\n\nUse `<Link href="/courses">` instead of `<a>` so navigation stays client-side and instant.',
      },
      {
        title: 'Server components and data fetching',
        section: 'Next.js',
        durationMin: 17,
        content:
          'By default every component in the App Router runs on the server. That means you can query the database directly in a page:\n\n```tsx\nexport default async function CoursesPage() {\n  const courses = await prisma.course.findMany({ where: { published: true } });\n  return <CourseGrid courses={courses} />;\n}\n```\n\nAdd `"use client"` only where you need interactivity — state, effects or event handlers.',
      },
      {
        title: 'Modelling data with Prisma',
        section: 'Data',
        durationMin: 19,
        content:
          'Define your models once and Prisma generates a typed client:\n\n```prisma\nmodel Course {\n  id        String   @id @default(cuid())\n  slug      String   @unique\n  title     String\n  price     Int      @default(0)\n  bookings  Booking[]\n}\n```\n\nThen `npx prisma migrate dev --name init` creates the tables and `npx prisma studio` gives you a UI to inspect them.',
      },
      {
        title: 'Server actions: writing data without an API layer',
        section: 'Data',
        durationMin: 16,
        content:
          '```tsx\n"use server";\n\nexport async function bookCourse(courseId: string) {\n  const user = await requireUser();\n  await prisma.booking.create({ data: { userId: user.id, courseId } });\n  revalidatePath("/dashboard");\n}\n```\n\nCall it straight from a form\'s `action`. The browser posts, the server runs, the page revalidates — no fetch code to maintain.',
      },
      {
        title: 'Authentication and protected routes',
        section: 'Data',
        durationMin: 20,
        content:
          'Sessions are a signed cookie. On each request you verify the cookie and load the user.\n\n```ts\nexport async function requireUser() {\n  const session = await readSession();\n  if (!session) redirect("/login");\n  return session;\n}\n```\n\nNever store a plain password: hash with bcrypt and compare on login. Never trust a role sent from the client — read it from the database.',
      },
      {
        title: 'Deploying to production',
        section: 'Shipping',
        durationMin: 14,
        content:
          'Checklist before you deploy:\n\n1. `npm run build` passes with no type errors.\n2. Environment variables set: `DATABASE_URL`, `AUTH_SECRET`.\n3. Run `prisma migrate deploy` against the production database.\n4. Add metadata, `sitemap.ts` and `robots.ts` for SEO.\n5. Test the whole flow once on the deployed URL before you share it.',
        resources: [{ name: 'Production checklist', url: '/resources/deploy-checklist.txt', size: '9 KB' }],
      },
    ],
    quizzes: [
      {
        title: 'React and Next.js check',
        description: 'Confirm the core ideas before you deploy your app.',
        passingScore: 70,
        afterLesson: 4,
        questions: [
          {
            prompt: 'Where can hooks such as useState be called?',
            explanation: 'Hooks must run in the same order on every render, so they go at the top level of a component.',
            answers: [
              { text: 'Inside if statements, to save work' },
              { text: 'At the top level of a component or custom hook', correct: true },
              { text: 'Inside loops over an array' },
              { text: 'Anywhere, React sorts it out' },
            ],
          },
          {
            prompt: 'In the App Router, which file creates the route /courses/[slug]?',
            explanation: 'A folder with square brackets creates a dynamic segment, and page.tsx renders it.',
            answers: [
              { text: 'app/courses/slug.tsx' },
              { text: 'pages/courses/[slug].tsx' },
              { text: 'app/courses/[slug]/page.tsx', correct: true },
              { text: 'app/[slug]/courses.tsx' },
            ],
          },
          {
            prompt: 'When do you need the "use client" directive?',
            explanation: 'Server components are the default; opt into the client only for interactivity.',
            answers: [
              { text: 'When the component uses state or event handlers', correct: true },
              { text: 'On every component file' },
              { text: 'Only in layout.tsx' },
              { text: 'When fetching from the database' },
            ],
          },
          {
            prompt: 'What is the safest way to store a user password?',
            explanation: 'A slow one-way hash such as bcrypt means a leaked database still does not expose passwords.',
            answers: [
              { text: 'Encrypted with a key in the codebase' },
              { text: 'Hashed with bcrypt', correct: true },
              { text: 'Base64 encoded' },
              { text: 'In plain text but over HTTPS' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'graphic-design-mastery',
    title: 'Graphic Design Mastery — Astaan, Brand iyo Social Media',
    subtitle: 'Naqshadee logo, astaan ganacsi iyo sawirro baraha bulshada oo macmiil laga qaadan karo.',
    description:
      'Koorsadan waxaad ku baraneysaa nidaamka naqshadeynta ee xirfadlayaashu isticmaalaan: sida looga bilaabo fikradda ilaa logo dhammaystiran, sida midabada iyo farta loo doorto, iyo sida loo abuuro qorshe astaan (brand kit) oo macmiilka la siiyo. Waxaad sidoo kale baraneysaa qiimeynta shaqada iyo sida macaamiisha loo helo.',
    category: 'graphic-design',
    instructor: 'hodan-maxamed',
    level: 'BEGINNER',
    language: 'so',
    price: 1900,
    compareAtPrice: 3500,
    featured: true,
    tags: ['design', 'logo', 'branding', 'figma', 'illustrator'],
    requirements: [
      'Kombiyuutar leh Figma (bilaash) ama Adobe Illustrator.',
      'Xiisaha farshaxanka — khibrad hore looma baahna.',
    ],
    outcomes: [
      'Fahan asaasiga naqshadeynta: isku-dheelitirnaan, kala sarreyn, boos.',
      'Dooro midabo iyo far ku habboon ganacsiga.',
      'Naqshadee logo dhammaystiran oo leh nooc kala duwan.',
      'Diyaari brand kit macmiilka la siiyo.',
      'Abuur sawirro Instagram iyo Facebook oo isku qaab ah.',
    ],
    lessons: [
      {
        title: 'Waa maxay naqshadeyntu run ahaantii?',
        section: 'Asaasiga',
        durationMin: 9,
        isPreview: true,
        content:
          'Naqshadeyntu ma aha inaad "wax qurux badan" samayso oo keliya — waa xallinta dhibaato gaar ah.\n\nSu’aalaha aad marwalba weydiiso ka hor inta aanad bilaabin:\n1. Yaa arkaya? (dhagaystaha)\n2. Maxay tahay farriinta hal jumlo?\n3. Halkee ayay ka muuqan doontaa? (taleefan, calaamad, koob)\n\nHaddii aadan jawaabin saddexdan, naqshaddu waxay noqonaysaa qurux aan shaqeynayn.',
      },
      {
        title: 'Afarta xeer ee muuqaalka: CRAP',
        section: 'Asaasiga',
        durationMin: 12,
        content:
          'Xeerarka aasaasiga ah:\n\n- Contrast (kala duwanaansho): waxa muhiimka ah ka dhig mid iska soo baxaya.\n- Repetition (soo noqnoqosho): isticmaal isla midabada iyo farta guud ahaan.\n- Alignment (isku-toosin): ha ku dhigin wax si aan qorshaysnayn — wax kastaa xariiq ha raaco.\n- Proximity (u dhowaansho): waxyaabaha isku xiran isku dhowee.\n\nHal shaqo oo aad hagaajiso afartan waxay isla markiiba u ekaataa mid xirfad leh.',
      },
      {
        title: 'Midabada: sida loo doorto oo aan la khaldin',
        section: 'Midab & Far',
        durationMin: 14,
        content:
          'Bilow hal midab oo aasaasi ah (brand color), ka dibna ku dar:\n- Midab taageero (accent)\n- Madow/cawlan qoraalka\n- Cad ama cawl khafiif ah asalka\n\nHubi kala duwanaanta akhrinta (contrast ratio) ugu yaraan 4.5:1 qoraalka yar. Isticmaal qalab sida Figma contrast checker.\n\nMidabada dhaqanka Soomaaliyeed: buluug (kalsooni), cagaar (koritaan), huruud (firfircooni). Ka fikir macnaha, ma aha kaliya quruxda.',
      },
      {
        title: 'Farta (typography) — labo far way ku filan yihiin',
        section: 'Midab & Far',
        durationMin: 13,
        content:
          'Qaanuunka: hal far cinwaannada, hal far qoraalka. Wax ka badan saddex far shaqo kastaa waa qasnaan.\n\nCabbirka: 16px waa ugu yaraan qoraalka websaydhka. Cinwaannada u dhig 1.5–2.5 jeer qoraalka.\n\nMasaafada xariiqda (line-height): 1.5 qoraalka dheer.\n\nAf-Soomaaligu wuxuu isticmaalaa xarfaha Laatiinka, sidaa darteed farihii Ingiriisiga way shaqeeyaan — laakiin hubi in dhibcaha iyo shaddaha si fiican u muuqdaan.',
      },
      {
        title: 'Habka logo-samaynta: fikrad ilaa qaab',
        section: 'Logo',
        durationMin: 18,
        content:
          'Shan tallaabo:\n\n1. Su’aalo weydii macmiilka (brief): waa maxay ganacsiga, yaa macmiilkiisa ah?\n2. Sawir 20 fikrado ah qalin iyo warqad — degdeg, ha qurxin.\n3. Dooro 3 fikradood oo ugu xoog badan, kombiyuutarka ku dhis.\n4. Tijaabi: madow-cad, yar-weyn, calaamad iyo websaydh.\n5. Gudbi laba doorasho oo keliya — 10 doorasho macmiilka way wareersiisaa.',
      },
      {
        title: 'Brand kit: waxa macmiilka la siiyo',
        section: 'Logo',
        durationMin: 15,
        content:
          'Xirfadlaha wuxuu bixiyaa xirmo dhammaystiran:\n\n- Logo: SVG, PNG (asal caddaan, madow, hal midab)\n- Midabada: koodhka HEX iyo RGB\n- Farta: magaca farta iyo cabbirada\n- Tusaalayaal isticmaal: kaarka ganacsiga, boostada bulshada\n- Warqad hage ah (brand guide) 4–8 bog\n\nTani waa waxa kala saara $50 shaqo iyo $500 shaqo.',
        resources: [{ name: 'Brand kit checklist', url: '/resources/brand-kit-checklist.txt', size: '12 KB' }],
      },
      {
        title: 'Naqshadeynta baraha bulshada',
        section: 'Social media',
        durationMin: 16,
        content:
          'Cabbirada 2025:\n- Instagram post: 1080×1350 (4:5) — booska ugu weyn.\n- Story / Reel: 1080×1920.\n- Facebook post: 1200×630.\n\nSamee template Figma ah oo aad dib u isticmaasho: hal qaab, midabo go’an, meel logo. Waqti badan ayaad badbaadinaysaa, macmiilkuna wuxuu helayaa muuqaal isku mid ah.',
      },
      {
        title: 'Qiimeynta shaqada iyo helitaanka macaamiisha',
        section: 'Shaqada',
        durationMin: 14,
        content:
          'Ha ku qiimeyn saacadaha — ku qiimee qiimaha aad siinayso.\n\nTusaale qiimo suuqa Soomaaliyeed (2025):\n- Logo fudud: $60–$150\n- Brand kit dhammaystiran: $250–$600\n- Bishii social media (12 boost): $150–$400\n\nSida macaamiisha loo helo: shaqadaada muuji Instagram, kaga jawaab kooxaha ganacsiga WhatsApp, oo bilaash u samee laba ganacsi oo yar si aad u hesho tusaale iyo talo.',
      },
    ],
    quizzes: [
      {
        title: 'Imtixaanka naqshadeynta',
        description: 'Hubi inaad fahantay xeerarka muuqaalka iyo habka logo-samaynta.',
        passingScore: 70,
        afterLesson: 3,
        questions: [
          {
            prompt: 'Xeerka "Proximity" maxuu ka hadlayaa?',
            explanation: 'Waxyaabaha macnahoodu isku xiran yahay waa in la isku dhoweeyaa si indhuhu u fahmaan.',
            answers: [
              { text: 'Waxyaabaha isku xiran isku dhowee', correct: true },
              { text: 'Midabada isku ekaysii' },
              { text: 'Farta weyneyso' },
              { text: 'Sawirka dhinaca bidix dhig' },
            ],
          },
          {
            prompt: 'Immisa far ayaa inta badan ku filan hal naqshad?',
            explanation: 'Hal far cinwaannada, hal far qoraalka — waa qaabka ugu nadiifsan.',
            answers: [{ text: 'Hal' }, { text: 'Laba', correct: true }, { text: 'Afar' }, { text: 'Lix' }],
          },
          {
            prompt: 'Faylka noocee ah ayaa logo-ga u wanaagsan si aan tayadu u lumin marka la weyneeyo?',
            explanation: 'SVG waa vector — cabbir kasta wuu la qabsadaa iyada oo aan la burburin.',
            answers: [{ text: 'JPG' }, { text: 'PNG' }, { text: 'SVG', correct: true }, { text: 'GIF' }],
          },
          {
            prompt: 'Immisa doorasho ayaa ugu wanaagsan in macmiilka la gudbiyo?',
            explanation: 'Laba ilaa saddex doorasho oo xoog leh way ka fiican yihiin toban oo wareersiinaya.',
            answers: [
              { text: '1 keliya' },
              { text: '2–3', correct: true },
              { text: '10 ama ka badan' },
              { text: 'Wixii aad haysato oo dhan' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'digital-marketing-somalia',
    title: 'Digital Marketing — Suuq-geyn Ganacsi Soomaaliyeed',
    subtitle: 'Facebook, Instagram, TikTok iyo WhatsApp u isticmaal si aad iibka u kordhiso.',
    description:
      'Koorsadani waxay ku bareysaa sida ganacsi Soomaaliyeed loogu suuq-geeyo internetka: sida loo qoro qoraal iib keena, sida loo maamulo Facebook iyo Instagram, sida loo maalgeliyo xayeysiis (ads) oo aan lacag lumin, iyo sida natiijada loo cabbiro. Tusaalayaasha oo dhan waxay ka yimaadeen ganacsi dhab ah oo ku yaal Muqdisho iyo Hargeysa.',
    category: 'digital-marketing',
    instructor: 'yuusuf-cali-nuur',
    level: 'BEGINNER',
    language: 'so',
    price: 1500,
    featured: true,
    tags: ['marketing', 'facebook ads', 'social media', 'seo', 'content'],
    requirements: [
      'Taleefan casri ah ama kombiyuutar.',
      'Akoon Facebook ah (mid shaqsi ah oo aad ka abuurto bogga ganacsiga).',
      'Ganacsi yar oo aad ku tijaabiso — ama mid saaxiibkaa leeyahay.',
    ],
    outcomes: [
      'Qorshee strategy suuq-geyn oo 30-maalmood ah.',
      'Qor qoraal iib keena (copywriting) oo Af-Soomaali ah.',
      'Maamul boggaga Facebook iyo Instagram si xirfad leh.',
      'Samee xayeysiis Meta ah oo miisaaniyad yar ku shaqeeya.',
      'Cabbir natiijada oo go’aan ku salee xogta.',
    ],
    lessons: [
      {
        title: 'Suuq-geynta dijitaalku waa maxay?',
        section: 'Aasaaska',
        durationMin: 8,
        isPreview: true,
        content:
          'Suuq-geynta dijitaalku waa isticmaalka internetka si aad u gaadho dadka doonaya waxa aad iibinayso.\n\nQaybaha ugu waaweyn ee Soomaaliya:\n1. Facebook & Instagram — dhagaystaha ugu weyn.\n2. TikTok — dhallinyarada 16–28.\n3. WhatsApp Business — halka iibku ku dhammaado.\n4. Google/SEO — dadka wax raadinaya.\n\nGanacsi kasta looma baahna dhammaantood. Dooro laba oo ku fiicnow.',
      },
      {
        title: 'Aqoonso macmiilkaaga (customer persona)',
        section: 'Aasaaska',
        durationMin: 12,
        content:
          'Ha iibin "qof kasta". Qor macmiil hal ah:\n\nTusaale: "Faadumo, 26 jir, Muqdisho ku nooshahay, macallimad, taleefanka ayay wax ku iibsataa habeenkii 9–11pm, waxay jecel tahay in lacagta la keeno guriga (delivery)."\n\nMarkaad tan taqaan, qoraalkaaga, waqtiga aad boost sameyso iyo sawirka aad doorato — dhammaantood way is beddelayaan.',
      },
      {
        title: 'Copywriting: qoraal iib keena',
        section: 'Content',
        durationMin: 15,
        content:
          'Qaabka AIDA:\n\n- Attention: xariiqda hore ha noqoto mid istaajisa. "Ma daashay dharka aan nadiifsanayn?"\n- Interest: sharax dhibaatada.\n- Desire: muuji natiijada — sawir ka hor/ka dib.\n- Action: sheeg si cad waxa la sameeyo. "WhatsApp noogu soo dir 61-XXXXXXX."\n\nQaladka ugu badan: qoraal aan lahayn tallaabo cad (call to action).',
      },
      {
        title: 'Facebook & Instagram: bog xirfad leh',
        section: 'Baraha bulshada',
        durationMin: 14,
        content:
          'Liiska hubinta bogga:\n- Magac cad (ma aha "Shop 1")\n- Sawirka logo-ga (170×170 ugu yaraan)\n- Cover sawir muujinaya waxa aad iibiso\n- Qaybta About: goobta, saacadaha, telefoonka\n- Badhanka "Send Message" oo ku xiran WhatsApp\n\nBoostada: 3–5 usbuucii ayaa ku filan haddii ay tayo leeyihiin. Joogtaynta ayaa ka muhiimsan tirada.',
      },
      {
        title: 'Qorshaha content-ka ee 30 maalmood',
        section: 'Content',
        durationMin: 16,
        content:
          'Isticmaal saddexda nooc:\n\n1. Wax bar (40%) — talooyin ku saabsan waxa aad iibiso.\n2. Kalsooni dhis (30%) — macaamiil ku faraxsan, hawsha gadaasheeda.\n3. Iibi (30%) — qiimo, dalab, xayeysiis.\n\nQor kalandar usbuuc ah oo hore u diyaari sawirrada. Ganacsiyada guuleysta ma aha kuwa ugu hibada badan — waa kuwa joogtada ah.',
        resources: [{ name: '30-day content calendar', url: '/resources/content-calendar.txt', size: '15 KB' }],
      },
      {
        title: 'Xayeysiiska Meta: miisaaniyad yar, natiijo weyn',
        section: 'Xayeysiis',
        durationMin: 20,
        content:
          'Tallaabooyinka:\n\n1. Abuur Meta Business Suite akoon.\n2. Dooro hadaf: Messages (WhatsApp) ayaa Soomaaliya ugu shaqeeya.\n3. Dhagaystaha: goobta (Muqdisho + 25km), da’da, xiisaha.\n4. Miisaaniyad: bilow $3–$5 maalintii, 5 maalmood.\n5. Laba xayeysiis isku mar tijaabi (A/B) — mid sawir, mid muuqaal.\n6. Maalinta 6-aad, jooji kan liita, lacagta ku dar kan shaqeeya.\n\nHalis: ha bilaabin $50 hal maalin. Yaree, baro, ka dibna kordhi.',
      },
      {
        title: 'WhatsApp Business: halka iibku dhammaado',
        section: 'Xayeysiis',
        durationMin: 12,
        content:
          'Dejinta:\n- Catalog: alaabta iyo qiimaha ku dar.\n- Quick replies: jawaabaha soo noqnoqda hore u qor.\n- Away message: waqtiga aad xirnaanto.\n- Labels: "Cusub", "Dalbaday", "Bixiyay".\n\nJawaab celinta degdegga ah ayaa iibka labanlaabta. Haddii aad ka jawaabto 5 daqiiqo gudahood, fursaddaadu si weyn ayay u kordheysaa.',
      },
      {
        title: 'Cabbiraadda: tirooyinka dhab ahaan muhiimka ah',
        section: 'Cabbiraad',
        durationMin: 13,
        content:
          'Ha ku farxin "likes". Tirooyinka muhiimka ah:\n\n- Reach: immisa qof ayaa arkay.\n- Cost per message: immisa lacag ah ayay kugu qaadatay hal fariin.\n- Conversion: immisa fariin ayaa iib noqday.\n- Customer value: macmiil kastaa immisa uu kuu keeno bishii.\n\nQor tirooyinkan usbuuc kasta. Kaliya markaad cabbirto ayaad hagaajin kartaa.',
      },
    ],
    quizzes: [
      {
        title: 'Imtixaanka suuq-geynta',
        description: 'Hubi qorshahaaga suuq-geyn ka hor inta aanad lacag ku bixin xayeysiis.',
        passingScore: 70,
        afterLesson: 4,
        questions: [
          {
            prompt: 'Qaabka AIDA "A"-da ugu dambeysa maxay ka dhigan tahay?',
            explanation: 'Action — tallaabada aad rabto in macmiilku qaado, sida "WhatsApp noo soo dir".',
            answers: [
              { text: 'Attention' },
              { text: 'Action', correct: true },
              { text: 'Analysis' },
              { text: 'Audience' },
            ],
          },
          {
            prompt: 'Miisaaniyaddee ayaa ugu fiican marka aad markii ugu horreysay xayeysiis bilaabayso?',
            explanation: 'Bilow yar ($3–$5 maalintii), tijaabi, ka dibna kordhi kan shaqeeya.',
            answers: [
              { text: '$50 hal maalin' },
              { text: '$3–$5 maalintii oo dhawr maalmood ah', correct: true },
              { text: '$200 bishii oo hal xayeysiis ah' },
              { text: 'Lacag la’aan — organic keliya' },
            ],
          },
          {
            prompt: 'Tirada kee ayaa ugu muhiimsan ganacsi doonaya iib?',
            explanation: 'Likes ma aha iib. Qiimaha hal fariin/macmiil iyo conversion-ku waa kuwa muhiimka ah.',
            answers: [
              { text: 'Tirada likes' },
              { text: 'Tirada raacayaasha (followers)' },
              { text: 'Cost per message iyo conversion', correct: true },
              { text: 'Tirada boostada' },
            ],
          },
          {
            prompt: 'Qaybta content-ka "wax bar" waa inay noqotaa qiyaastii?',
            explanation: 'Qiyaastii 40% wax barid, 30% kalsooni, 30% iib — taasi waxay ka dhigeysaa bogga mid la raaco.',
            answers: [{ text: '10%' }, { text: '40%', correct: true }, { text: '80%' }, { text: '100%' }],
          },
        ],
      },
    ],
  },
  {
    slug: 'english-for-work',
    title: 'English for Work — Practical Speaking and Writing',
    subtitle: 'Speak with confidence in interviews, meetings and emails.',
    description:
      'A practical English course for Somali speakers who need English at work or for study. Instead of grammar drills, you practise the exact situations you face: introducing yourself, answering interview questions, writing a clear email, joining a meeting and asking for what you need. Every lesson gives you sentences you can use the same day.',
    category: 'english-language',
    instructor: 'sagal-ibraahim',
    level: 'BEGINNER',
    language: 'en',
    price: 0,
    featured: true,
    tags: ['english', 'speaking', 'business english', 'interview', 'writing'],
    requirements: [
      'Basic English reading (you can read this description).',
      'A notebook — you will write and speak in every lesson.',
    ],
    outcomes: [
      'Introduce yourself clearly in 30 seconds.',
      'Answer the ten most common interview questions.',
      'Write professional emails that get a reply.',
      'Take part in a meeting: agree, disagree, ask for clarification.',
      'Build a habit that keeps improving your English after the course.',
    ],
    lessons: [
      {
        title: 'How to use this course',
        section: 'Start here',
        durationMin: 6,
        isPreview: true,
        content:
          'Three rules for this course:\n\n1. Speak out loud. Reading silently does not build speaking.\n2. Repeat each lesson twice — once to understand, once to practise.\n3. Use one new phrase in a real conversation the same day.\n\nKeep a notebook with two columns: the phrase, and where you used it.',
      },
      {
        title: 'Introducing yourself in 30 seconds',
        section: 'Speaking',
        durationMin: 11,
        isPreview: true,
        content:
          'A strong introduction has three parts:\n\n1. Name and role — "My name is Amina, I work as an accountant."\n2. Experience — "I have three years of experience in a trading company."\n3. Goal — "I am looking for a role where I can use my Excel and reporting skills."\n\nPractice: record yourself on your phone. Listen once. Record again. The second one is always better.',
      },
      {
        title: 'The ten most common interview questions',
        section: 'Speaking',
        durationMin: 18,
        content:
          'Prepare short answers for these:\n\n1. Tell me about yourself.\n2. Why do you want this job?\n3. What are your strengths?\n4. What is a weakness you are working on?\n5. Tell me about a difficult situation at work.\n6. Where do you see yourself in three years?\n7. Why should we hire you?\n8. How do you handle pressure?\n9. Do you prefer working alone or in a team?\n10. Do you have any questions for us?\n\nUse the STAR pattern for story questions: Situation, Task, Action, Result.',
        resources: [{ name: 'Interview answer template', url: '/resources/interview-template.txt', size: '11 KB' }],
      },
      {
        title: 'Writing an email that gets a reply',
        section: 'Writing',
        durationMin: 14,
        content:
          'Structure:\n\n- Subject: specific, not "Hello". → "Invoice 204 — payment confirmation"\n- Greeting: "Dear Mr Ahmed," or "Hello Sagal,"\n- First line: why you are writing.\n- Middle: the detail, in short paragraphs.\n- Last line: what you want them to do, and by when.\n- Sign-off: "Kind regards, Amina Yuusuf"\n\nShort emails get faster replies. If it is longer than six lines, use bullet points.',
      },
      {
        title: 'Meeting language: agree, disagree, clarify',
        section: 'Speaking',
        durationMin: 13,
        content:
          'Useful phrases:\n\nAgreeing: "That makes sense." / "I agree with Ahmed on this."\nDisagreeing politely: "I see it a little differently." / "Can I offer another view?"\nClarifying: "Sorry, could you repeat that?" / "Do you mean we start on Monday?"\nBuying time: "That is a good question — let me think for a second."\n\nNever pretend you understood. Asking is professional; guessing is expensive.',
      },
      {
        title: 'Everyday grammar that actually matters',
        section: 'Grammar',
        durationMin: 16,
        content:
          'Focus on the three tenses you use 90% of the time:\n\n- Present simple: facts and habits. "I work at a bank."\n- Past simple: finished actions. "I finished the report yesterday."\n- Present perfect: experience or unfinished time. "I have worked here for two years."\n\nCommon mistake: "I am working here since 2022." → "I have been working here since 2022."',
      },
      {
        title: 'Pronunciation: sounds Somali speakers find hard',
        section: 'Speaking',
        durationMin: 15,
        content:
          'Practice pairs:\n\n- /p/ vs /b/: pen — Ben, park — bark\n- /v/ vs /f/: very — ferry, save — safe\n- /θ/ (think) — put your tongue between your teeth.\n- Word stress: PHOtograph, phoTOgrapher, photoGRAPHic.\n\nSay each pair ten times slowly, then five times at normal speed.',
      },
      {
        title: 'Keeping your English alive after this course',
        section: 'Habits',
        durationMin: 10,
        content:
          'A simple weekly routine:\n\n- Monday: read one news article aloud (5 min).\n- Wednesday: write five sentences about your week.\n- Friday: speak for two minutes on any topic, recorded.\n- Every day: learn three words in context, not in a list.\n\nTwenty minutes a day beats three hours on Saturday.',
      },
    ],
    quizzes: [
      {
        title: 'English for work check',
        description: 'Check the phrases and grammar from the course.',
        passingScore: 70,
        afterLesson: 5,
        questions: [
          {
            prompt: 'Which sentence is correct?',
            explanation: 'Use the present perfect continuous with "since" for something that started in the past and continues.',
            answers: [
              { text: 'I am working here since 2022.' },
              { text: 'I have been working here since 2022.', correct: true },
              { text: 'I work here since 2022.' },
              { text: 'I worked here since 2022.' },
            ],
          },
          {
            prompt: 'What does STAR stand for in interview answers?',
            explanation: 'Situation, Task, Action, Result — a clear structure for story answers.',
            answers: [
              { text: 'Situation, Task, Action, Result', correct: true },
              { text: 'Start, Talk, Ask, Reply' },
              { text: 'Skill, Time, Answer, Review' },
              { text: 'Study, Test, Apply, Repeat' },
            ],
          },
          {
            prompt: 'Which email subject line is best?',
            explanation: 'A specific subject tells the reader what the email is about before opening it.',
            answers: [
              { text: 'Hello' },
              { text: 'Question' },
              { text: 'Invoice 204 — payment confirmation', correct: true },
              { text: 'Urgent!!!' },
            ],
          },
          {
            prompt: 'Someone speaks too fast in a meeting. What is the professional response?',
            explanation: 'Asking for clarification is normal and professional; guessing causes mistakes.',
            answers: [
              { text: 'Say nothing and guess later' },
              { text: '"Sorry, could you repeat that?"', correct: true },
              { text: 'Leave the meeting' },
              { text: 'Ask a colleague after the deadline' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'computer-skills-basics',
    title: 'Xirfadaha Kombiyuutarka — Windows, Internet iyo Office',
    subtitle: 'Xirfadaha shaqo kasta lagaa rabo, laga bilaabo eber.',
    description:
      'Haddii aadan hore u isticmaalin kombiyuutar ama aad rabto inaad xoojiso, koorsadani waa bilowgaaga. Waxaad baraneysaa maamulka faylasha, qorista Word, xisaabinta Excel, samaynta PowerPoint, isticmaalka iimaylka iyo internetka si ammaan ah. Cashar kastaa wuxuu leeyahay layli aad kombiyuutarkaaga ku sameyso.',
    category: 'computer-skills',
    instructor: 'ilyaas-warsame',
    level: 'BEGINNER',
    language: 'so',
    price: 900,
    tags: ['computer', 'windows', 'excel', 'word', 'internet'],
    requirements: ['Kombiyuutar Windows ah ama laptop.', 'Internet (qaar casharrada waa la sameyn karaa offline).'],
    outcomes: [
      'Maamul faylal iyo galal si habaysan.',
      'Qor warqad Word ah oo xirfad leh.',
      'Isticmaal Excel: xisaab, shaandhayn, shaxanno.',
      'Samee PowerPoint bandhig ah.',
      'Isticmaal iimaylka iyo internetka si ammaan ah.',
    ],
    lessons: [
      {
        title: 'Barashada kombiyuutarka iyo Windows',
        section: 'Aasaaska',
        durationMin: 12,
        isPreview: true,
        content:
          'Qaybaha kombiyuutarka:\n- Hardware: shaashadda, keyboard-ka, mouse-ka, CPU-ga.\n- Software: Windows (nidaamka), barnaamijyada (Word, Chrome).\n\nDesktop-ka, Taskbar-ka iyo Start Menu-ga. Ku baro furayaasha degdegga ah:\n- Ctrl + C / Ctrl + V — koobi/dhaji\n- Ctrl + Z — celi\n- Alt + Tab — u beddel barnaamij kale\n- Windows + E — fur File Explorer',
      },
      {
        title: 'Maamulka faylasha iyo galalka',
        section: 'Aasaaska',
        durationMin: 14,
        content:
          'Habka habaysan:\n\nDocuments/\n  Shaqada/\n    2025/\n      Warbixinno/\n      Xisaabaadka/\n  Shakhsiga/\n\nMagacaynta faylasha: `2025-03-warbixin-bishii.docx` — taariikhda hore ayaa u ogolaanaysa inay si toosan u kala hor maraan.\n\nMarwalba samee nuqul (backup): Google Drive ama USB.',
      },
      {
        title: 'Microsoft Word: warqad xirfad leh',
        section: 'Office',
        durationMin: 18,
        content:
          'Waxa aad baraneyso:\n- Qoraalka: far, cabbir, midab, bold/italic\n- Styles: Heading 1, Heading 2 — waxay abuuraan liiska tusmada\n- Layout: hagaajinta xadka (margins), tirada bogga\n- Shaxda (table) iyo sawirrada\n- Kaydinta PDF: File → Save as → PDF\n\nLayli: qor CV hal bog ah oo isticmaalaya Heading styles.',
        resources: [{ name: 'CV template (text)', url: '/resources/cv-template.txt', size: '8 KB' }],
      },
      {
        title: 'Excel 1: xogta iyo xisaabta',
        section: 'Office',
        durationMin: 20,
        content:
          'Unug (cell), saf (row), tiir (column).\n\nQaacidooyinka aasaasiga ah:\n```\n=SUM(B2:B10)      wadarta\n=AVERAGE(B2:B10)  celceliska\n=MAX(B2:B10)      ugu badan\n=COUNT(B2:B10)    tirinta\n```\n\nMarwalba ka bilow `=`. Riix Enter si aad natiijada u aragto.',
      },
      {
        title: 'Excel 2: shaandhayn, kala saarid iyo shaxanno',
        section: 'Office',
        durationMin: 18,
        content:
          '- Sort: Data → Sort A→Z\n- Filter: Data → Filter, ka dibna dooro sheyga aad rabto\n- Conditional formatting: midab u yeel qiimaha ka weyn 1000\n- Chart: dooro xogta → Insert → Column chart\n\nLayli: samee shax iibka bishii, ka dib abuur chart muujinaya alaabta ugu iibka badan.',
      },
      {
        title: 'PowerPoint: bandhig cad',
        section: 'Office',
        durationMin: 15,
        content:
          'Xeerarka bandhigga:\n1. Hal fikrad slide kasta.\n2. Ugu badnaan 6 xariiq slide-ka.\n3. Far weyn (24pt ugu yaraan).\n4. Sawir ka fiican qoraal dheer.\n5. Dhammaadka: slide "Waxaan doonayaa inaad sameyso…".\n\nSlide Master wuxuu kuu ogolaanayaa inaad hal mar beddesho qaabka dhammaan slides-ka.',
      },
      {
        title: 'Iimaylka iyo internetka si ammaan ah',
        section: 'Internet',
        durationMin: 16,
        content:
          'Iimaylka: To, Cc, Bcc; mawduuc cad; faylal lifaaq ah.\n\nAmniga:\n- Furaha sirta: 12+ xaraf, isku dar xaraf, tiro iyo calaamado.\n- Ha isticmaalin isla furaha meel kasta.\n- Furo laba-tallaabo (2FA) haddii la heli karo.\n- Ha gujin xiriiriye aan la aqoon — phishing-ku wuxuu u ekaanayaa bangi ama shirkad aad taqaan.\n- Wi-Fi dadweynaha ha ku gelin bangiga.',
      },
      {
        title: 'Google Workspace: shaqo wadajir ah',
        section: 'Internet',
        durationMin: 14,
        content:
          'Google Docs, Sheets iyo Drive waa bilaash, waxayna kuu ogolaanayaan inaad qof kale la shaqeyso hal fayl isku mar.\n\n- Share → dooro "Viewer" ama "Editor"\n- Comments: @magac si aad qof ugu sheegto\n- Version history: File → Version history — wax waligood ma lumaan\n\nTani waxay ka dhigan tahay inaadan u baahnayn inaad faylal iimayl ku gudbiso mar kasta.',
      },
    ],
    quizzes: [
      {
        title: 'Imtixaanka xirfadaha kombiyuutarka',
        description: 'Hubi Windows, Word, Excel iyo amniga internetka.',
        passingScore: 60,
        afterLesson: 4,
        questions: [
          {
            prompt: 'Qaacidada Excel ee wadarta ku darta unugyada B2 ilaa B10?',
            explanation: '=SUM(B2:B10) ayaa isku darta dhammaan qiimayaasha xariiqda.',
            answers: [
              { text: '=SUM(B2:B10)', correct: true },
              { text: '=TOTAL(B2:B10)' },
              { text: '=ADD(B2+B10)' },
              { text: '=B2:B10' },
            ],
          },
          {
            prompt: 'Ctrl + Z maxay samaysaa?',
            explanation: 'Ctrl + Z waa "undo" — waxay celisaa ficilkii ugu dambeeyay.',
            answers: [
              { text: 'Way kaydisaa' },
              { text: 'Way celisaa ficilkii ugu dambeeyay', correct: true },
              { text: 'Way daabacdaa' },
              { text: 'Way xirtaa barnaamijka' },
            ],
          },
          {
            prompt: 'Kee ka mid ah ayaa furo sir ah oo ammaan ah?',
            explanation: 'Furaha dheer ee isku darka xarfaha, tirooyinka iyo calaamadaha ayaa ugu adag in la jebiyo.',
            answers: [
              { text: '123456' },
              { text: 'magacayga' },
              { text: 'Muq#2025$Baro!91', correct: true },
              { text: 'password' },
            ],
          },
          {
            prompt: 'Word: sidee liiska tusmada (table of contents) si toos ah loo abuuraa?',
            explanation: 'Marka aad isticmaasho Heading styles, Word wuxuu si toos ah u dhisi karaa tusmada.',
            answers: [
              { text: 'Adigoo gacanta ku qoraya' },
              { text: 'Adigoo isticmaalaya Heading styles', correct: true },
              { text: 'Adigoo sawir gelinaya' },
              { text: 'Adigoo PDF ka dhigaya' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'business-startup-somalia',
    title: 'Bilow Ganacsigaaga — Qorshe, Xisaab iyo Koritaan',
    subtitle: 'Ka bilow fikrad ilaa ganacsi macaamiil leh oo faa’iido dhaliya.',
    description:
      'Koorsadani waxay u talagashan tahay qof kasta oo doonaya inuu bilaabo ganacsi yar oo Soomaaliyeed: dukaan, adeeg, ama ganacsi online ah. Waxaad baraneysaa sida fikradda loo tijaabiyo, qiimaha loo dejiyo, xisaabta loo hayo, macaamiisha loo helo iyo sida ganacsigu u koro adigoon deyn ku dhicin.',
    category: 'business',
    instructor: 'khadra-cabdullaahi',
    level: 'BEGINNER',
    language: 'so',
    price: 1200,
    tags: ['business', 'startup', 'sme', 'bookkeeping', 'pricing'],
    requirements: ['Fikrad ganacsi ama xiise ah inaad bilowdo.', 'Buug iyo qalin — ama Excel.'],
    outcomes: [
      'Tijaabi fikradda ganacsiga ka hor inta aanad lacag ku bixin.',
      'Qor qorshe ganacsi oo hal bog ah.',
      'Dhig qiimo faa’iido leh oo suuqa ku habboon.',
      'Hay xisaabta maalinlaha ah si fudud.',
      'Hel macaamiil kuu soo noqnoqda.',
    ],
    lessons: [
      {
        title: 'Fikradda ganacsi ee shaqeysa',
        section: 'Bilowga',
        durationMin: 11,
        isPreview: true,
        content:
          'Fikrad wanaagsan ma aha mid cusub — waa mid dhibaato xallisa oo dad diyaar u ah inay lacag ku bixiyaan.\n\nSaddex su’aalood:\n1. Dhibaatadu ma dhab baa? (weydii 10 qof)\n2. Ma jiraan dad hadda lacag ku bixinaya xal kale?\n3. Ma bixin kartaa xal ka fiican, ka dhaqso badan ama ka jaban?\n\nHaddii saddexda jawaabi haa, sii soco.',
      },
      {
        title: 'Tijaabinta fikradda lacag yar',
        section: 'Bilowga',
        durationMin: 13,
        content:
          'Ha furin dukaan si aad u tijaabiso. Marka hore:\n\n- Iibi 10 alaab WhatsApp/Instagram adigoon bakhaar samaysan.\n- Qaado dalabyo hore (pre-orders).\n- Bixi adeegga gacanta ka hor inta aadan shaqaale qaadan.\n\nHaddii aadan 10 iib gaadhi karin adigoon dukaan lahayn, dukaanku ma xallinayo dhibaatada.',
      },
      {
        title: 'Qorshe ganacsi hal bog ah',
        section: 'Qorshaha',
        durationMin: 15,
        content:
          'Buug 40-bog ah looma baahna. Hal bog:\n\n1. Waxaan iibinayaa: …\n2. Macmiilkaygu waa: …\n3. Waxaan ka duwanahay tartamayaasha: …\n4. Qiimaha: … Kharashka: … Faa’iidada: …\n5. Sida macaamiishu ii heli doonaan: …\n6. Bishii koowaad hadafkaygu waa: …\n\nDib u eeg bil kasta oo wax ka beddel.',
        resources: [{ name: 'One-page business plan', url: '/resources/business-plan.txt', size: '10 KB' }],
      },
      {
        title: 'Qiimeynta: sida qiimaha loo dejiyo',
        section: 'Lacagta',
        durationMin: 16,
        content:
          'Qaladka ugu badan: qiimo aad u jaban si loo helo macaamiil.\n\nXisaabta:\nQiimaha alaabta + kharashka shaqada + qayb kharashka guud + faa’iido = qiimaha iibka\n\nTusaale: alaab $6 + shaqo $2 + kharash guud $1 = $9. Faa’iido 35% → qiime $12.\n\nHaddii macmiilku yiraahdo "waa qaali", ma aha qiimaha — waa qiimaha aad u sharaxday.',
      },
      {
        title: 'Xisaabta maalinlaha ah',
        section: 'Lacagta',
        durationMin: 14,
        content:
          'Diiwaan fudud oo Excel ah:\n\n| Taariikh | Sharaxaad | Gelin | Bixin | Haraaga |\n\nSaddex xeer:\n1. Kala saar lacagta ganacsiga iyo tan gurigaaga — akoon kala duwan.\n2. Qor kharash kasta, xitaa $1.\n3. Bil kasta xisaabi: gelin − bixin = faa’iido.\n\nGanacsiyada dhaca badankood ma waayaan macaamiil — waxay waayaan xisaab.',
      },
      {
        title: 'Helitaanka macaamiisha ugu horreeya',
        section: 'Koritaan',
        durationMin: 15,
        content:
          'Habab lacag yar ku shaqeeya:\n\n- Xiriirkaaga: 20 qof oo aad taqaan la hadal.\n- WhatsApp status: alaabta maalin kasta muuji.\n- Iskaashi: ganacsi kale oo isla macmiil leh la shaqee.\n- Bilaash tijaabo: 5 macmiil bilaash sii, ka codso talo iyo faallo.\n\nMacmiilka koowaad wuxuu keenayaa kan labaad haddii adeegguu ku faraxsan yahay.',
      },
      {
        title: 'Adeegga macaamiisha oo soo celiya',
        section: 'Koritaan',
        durationMin: 12,
        content:
          'Waxa macaamiishu xasuustaan:\n- Waqtiga jawaabta (ka jawaab 10 daqiiqo gudahood)\n- Ballan-qaad la oofiyo (haddii aad tidhi berri, berri keen)\n- Sida aad u xalliso qaladka (macmiil dhibaato la xalliyay wuxuu noqdaa mid daacad ah)\n\nWeydii macmiil kasta: "Sidee bay ahayd?" Talooyinka bilaashka ah ayaa ah kuwa ugu qaalisan.',
      },
      {
        title: 'Koritaan iyo maalgelin',
        section: 'Koritaan',
        durationMin: 13,
        content:
          'Marka aad diyaar u tahay inaad korto:\n\n1. Ku dar alaab ama adeeg macaamiishaadu hore u codsadeen.\n2. Shaqaale qaado marka aad 3 bilood joogto ah faa’iido samaysay.\n3. Deyn: kaliya qaado wax dakhli toos ah kordhinaya, oo kaliya haddii aad celin karto laba jeer lacagta bishii.\n\nMaalgelinta ugu ammaan ee ganacsi yar waa faa’iidadiisa dib loogu maalgeliyo.',
      },
    ],
    quizzes: [
      {
        title: 'Imtixaanka ganacsiga',
        description: 'Qorshaha, qiimeynta iyo xisaabta.',
        passingScore: 70,
        afterLesson: 4,
        questions: [
          {
            prompt: 'Sida ugu wanaagsan ee fikradda loo tijaabiyo waa?',
            explanation: 'Iibi tiro yar adigoon maalgelin weyn samayn — taasi waxay caddaynaysaa in dad lacag ku bixinayaan.',
            answers: [
              { text: 'Dukaan weyn fur' },
              { text: 'Iibi 10 alaab adigoon dukaan lahayn', correct: true },
              { text: 'Deyn bangi qaado' },
              { text: 'Shaqaale 5 ah qaado' },
            ],
          },
          {
            prompt: 'Qiimaha iibka waxaa ku jira?',
            explanation: 'Qiimaha alaabta, shaqada, kharashka guud iyo faa’iidada — haddii mid ka maqan yahay waad khasaaraysaa.',
            answers: [
              { text: 'Qiimaha alaabta oo keliya' },
              { text: 'Alaab + shaqo + kharash guud + faa’iido', correct: true },
              { text: 'Waxa tartamayaashu qaadaan oo keliya' },
              { text: 'Wixii macmiilku bixin karo' },
            ],
          },
          {
            prompt: 'Waa maxay xeerka koowaad ee xisaabta ganacsiga?',
            explanation: 'Lacagta ganacsiga waa in laga soocaa tan shaqsiga — haddii kale ma ogaan doontid faa’iidada.',
            answers: [
              { text: 'Kala saar lacagta ganacsiga iyo shaqsiga', correct: true },
              { text: 'Kaliya kharashyada waaweyn qor' },
              { text: 'Sannad kasta hal mar xisaabi' },
              { text: 'Xisaabiyaha ku wareeji wax kasta' },
            ],
          },
          {
            prompt: 'Goorma ayaa ugu ammaan in shaqaale la qaato?',
            explanation: 'Marka faa’iidadu joogto tahay — ma aha marka fikrad wanaagsan la hayo.',
            answers: [
              { text: 'Maalinta koowaad' },
              { text: 'Marka aad 3 bilood joogto ah faa’iido samaysay', correct: true },
              { text: 'Marka aad deyn hesho' },
              { text: 'Marka ehelku codsadaan' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'python-programming',
    title: 'Python Programming for Beginners',
    subtitle: 'Learn to program by solving real problems, one small script at a time.',
    description:
      'Python is the best first programming language: readable, powerful and used everywhere from data analysis to web servers. This course takes you from your first line of code to building small, useful programs — a budget tracker, a text-file report and a simple data analysis. No maths background required.',
    category: 'programming',
    instructor: 'ilyaas-warsame',
    level: 'BEGINNER',
    language: 'en',
    price: 1500,
    compareAtPrice: 2500,
    tags: ['python', 'programming', 'automation', 'data'],
    requirements: ['A computer where you can install Python 3.', 'Patience — programming is learned by typing, not watching.'],
    outcomes: [
      'Write Python scripts using variables, conditions and loops.',
      'Work with lists, dictionaries and files.',
      'Break a problem into functions.',
      'Handle errors so your program does not crash.',
      'Build a small budget-tracking program end to end.',
    ],
    lessons: [
      {
        title: 'Installing Python and running your first script',
        section: 'Foundations',
        durationMin: 12,
        isPreview: true,
        content:
          '1. Download Python 3 from python.org (tick "Add Python to PATH" on Windows).\n2. Open a terminal and run `python --version`.\n3. Create `hello.py`:\n\n```python\nname = input("What is your name? ")\nprint(f"Salaan, {name}! Welcome to Python.")\n```\n\n4. Run it: `python hello.py`\n\nIf you see your name printed back, your setup works.',
      },
      {
        title: 'Variables, numbers and strings',
        section: 'Foundations',
        durationMin: 14,
        content:
          '```python\nname = "Amina"        # str\nage = 26               # int\nprice = 12.50          # float\nis_student = True      # bool\n\nprint(f"{name} is {age} years old")\nprint(price * 3)\n```\n\nUseful string methods: `.upper()`, `.strip()`, `.split(",")`, `.replace("a", "b")`.',
      },
      {
        title: 'Conditions: making decisions',
        section: 'Foundations',
        durationMin: 13,
        content:
          '```python\nscore = int(input("Score: "))\n\nif score >= 70:\n    print("Passed")\nelif score >= 50:\n    print("Borderline — review the lesson")\nelse:\n    print("Not passed — try again")\n```\n\nIndentation is not decoration in Python — it defines the block.',
      },
      {
        title: 'Loops and lists',
        section: 'Core',
        durationMin: 16,
        content:
          '```python\nexpenses = [12.5, 40, 7.25, 100]\n\ntotal = 0\nfor amount in expenses:\n    total += amount\n\nprint(f"Total: ${total:.2f}")\nprint(f"Largest: ${max(expenses)}")\n```\n\nList comprehension, once you are comfortable:\n```python\nbig = [x for x in expenses if x > 20]\n```',
      },
      {
        title: 'Dictionaries: data with names',
        section: 'Core',
        durationMin: 15,
        content:
          '```python\nstudent = {"name": "Liibaan", "course": "Python", "progress": 40}\n\nprint(student["name"])\nstudent["progress"] = 65\n\nfor key, value in student.items():\n    print(key, "→", value)\n```\n\nUse `.get("key", default)` to avoid a crash when a key is missing.',
      },
      {
        title: 'Functions: naming a piece of work',
        section: 'Core',
        durationMin: 15,
        content:
          '```python\ndef monthly_total(expenses: list[float]) -> float:\n    """Return the sum of all expenses."""\n    return sum(expenses)\n\ndef is_over_budget(expenses, budget=500):\n    return monthly_total(expenses) > budget\n\nprint(is_over_budget([120, 300, 95]))\n```\n\nA function should do one thing and have a name that says what it does.',
      },
      {
        title: 'Files and error handling',
        section: 'Core',
        durationMin: 17,
        content:
          '```python\ntry:\n    with open("expenses.txt", "r", encoding="utf-8") as f:\n        lines = [line.strip() for line in f if line.strip()]\nexcept FileNotFoundError:\n    print("No file yet — starting fresh")\n    lines = []\n\nwith open("expenses.txt", "a", encoding="utf-8") as f:\n    f.write("2025-03-14,Transport,3.5\\n")\n```\n\n`with` closes the file for you, even if an error happens.',
      },
      {
        title: 'Project: build a budget tracker',
        section: 'Project',
        durationMin: 22,
        content:
          'Requirements for your program:\n\n1. Add an expense (date, category, amount).\n2. Save to a CSV file so data survives restart.\n3. Show a monthly total and a total per category.\n4. Warn when the month goes over budget.\n5. Handle bad input without crashing.\n\nBuild it one function at a time and test after each. When it works, add it to your portfolio with a short README.',
        resources: [{ name: 'Budget tracker starter', url: '/resources/budget-tracker.txt', size: '14 KB' }],
      },
    ],
    quizzes: [
      {
        title: 'Python fundamentals check',
        description: 'Variables, loops, dictionaries and functions.',
        passingScore: 70,
        afterLesson: 5,
        questions: [
          {
            prompt: 'What does `len([3, 5, 7])` return?',
            explanation: 'len() returns the number of items in the list — three.',
            answers: [{ text: '3', correct: true }, { text: '15' }, { text: '7' }, { text: 'Error' }],
          },
          {
            prompt: 'How do you safely read a key that may not exist in a dictionary?',
            explanation: '.get() returns a default instead of raising KeyError.',
            answers: [
              { text: 'student["missing"]' },
              { text: 'student.get("missing", 0)', correct: true },
              { text: 'student.find("missing")' },
              { text: 'student->missing' },
            ],
          },
          {
            prompt: 'What defines a block of code in Python?',
            explanation: 'Python uses indentation instead of braces to define blocks.',
            answers: [
              { text: 'Curly braces { }' },
              { text: 'Indentation', correct: true },
              { text: 'Semicolons' },
              { text: 'The end keyword' },
            ],
          },
          {
            prompt: 'Which statement handles a missing file without crashing?',
            explanation: 'try/except FileNotFoundError catches the specific error and lets you recover.',
            answers: [
              { text: 'try / except FileNotFoundError', correct: true },
              { text: 'if file.exists' },
              { text: 'catch(error)' },
              { text: 'assert open(file)' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'social-media-content',
    title: 'Content Creation — Sawir, Muuqaal iyo Reels',
    subtitle: 'Taleefankaaga ku samee content xirfad leh oo dad soo jiita.',
    description:
      'Ma u baahnid kamera qaali ah. Koorsadan waxaad ku baraneysaa sida taleefanka loogu duubo muuqaal iftiin fiican leh, sida loo tafatiro CapCut, sida loo qoro qoraal (script) 30-ilbiriqsi ah, iyo sida algorithm-ka Reels iyo TikTok u shaqeeyo.',
    category: 'digital-marketing',
    instructor: 'yuusuf-cali-nuur',
    level: 'BEGINNER',
    language: 'so',
    price: 900,
    tags: ['content', 'reels', 'tiktok', 'video', 'capcut'],
    requirements: ['Taleefan leh kamera.', 'CapCut (bilaash) ama tafatire kale.'],
    outcomes: [
      'Duub muuqaal iftiin iyo cod wanaagsan leh.',
      'Qor script 30-ilbiriqsi ah oo dadka hayn kara.',
      'Tafatir CapCut: goynta, qoraalka, muusikada.',
      'Fahan sida algorithm-ku u kala doorto.',
      'Samee jadwal content ah oo joogto ah.',
    ],
    lessons: [
      {
        title: 'Qalabka: taleefanka ayaa ku filan',
        section: 'Diyaargarow',
        durationMin: 9,
        isPreview: true,
        content:
          'Waxa dhab ahaan muhiimka ah:\n1. Iftiin — daaqad maalinnimo waa kamera $1000 dhaanta.\n2. Cod — u dhow taleefanka, meel aan sanqadh lahayn.\n3. Xasilloonaan — taleefanka meel dhig ama laba gacmood ku hay.\n\nWaxa aan muhiimka ahayn: kamera qaali ah, qol istuudiyo ah.',
      },
      {
        title: 'Iftiinka iyo goobta duubista',
        section: 'Diyaargarow',
        durationMin: 12,
        content:
          'Xeer: iftiinku waa inuu wejigaaga ku soo dhacaa, ma aha gadaashaada.\n\n- Daaqadda u soo jeeso.\n- Ha duubin qorraxda dhexdeeda (hooska adag).\n- Habeenkii: laambad caddaan ah oo warqad ku daboolan.\n- Asalka (background): nadiif oo aan qasnayn.',
      },
      {
        title: 'Script-ka 30-ilbiriqsi ah',
        section: 'Qoraalka',
        durationMin: 14,
        content:
          'Qaabka:\n\n0–3 ilbiriqsi: Hook. "Saddex qalad ayaa ganacsigaaga lacag ka lumiya."\n3–20: Nuxurka — saddex qodob oo degdeg ah.\n20–27: Natiijada ama tusaale.\n27–30: Tallaabo. "Raac si aad u barato kuwa kale."\n\nSaddexda ilbiriqsi ee hore ayaa go’aaminaya 80% guusha.',
        resources: [{ name: 'Reel script templates', url: '/resources/reel-scripts.txt', size: '7 KB' }],
      },
      {
        title: 'Tafatirka CapCut',
        section: 'Tafatir',
        durationMin: 18,
        content:
          'Tallaabooyinka:\n1. Import muuqaalka.\n2. Goo qaybaha aan loo baahnayn (Split → Delete) — waqti la’aan waa la daawadaa.\n3. Qoraal ku dar (Text) — far weyn, midab kala duwan.\n4. Auto captions: Text → Auto captions → hagaaji.\n5. Muusik: Audio → hoos u dhig 20–30% si codku u muuqdo.\n6. Export: 1080p, 30fps.',
      },
      {
        title: 'Algorithm-ka: waxa muuqaal kor u qaada',
        section: 'Koritaan',
        durationMin: 13,
        content:
          'Waxa la cabbiro:\n- Watch time: immisa boqolkiiba ayaa la daawaday.\n- Re-watch: dib ma loo daawaday?\n- Wadaag & keydin: calaamadaha ugu xoogan.\n- Faallooyin.\n\nSidaa darteed: gaaban ka dhig, hook adag ku bilow, dhammaadka ku dar sabab dib loogu daawado.',
      },
      {
        title: 'Jadwal content ah oo joogto ah',
        section: 'Koritaan',
        durationMin: 12,
        content:
          'Qorshe la wado:\n- Duub 4 muuqaal maalin kasta oo Sabti ah (batching).\n- Tafatir Axad.\n- Daabac Isniin, Arbaco, Jimce.\n\nJoogtaynta ayaa ka muhiimsan hal muuqaal oo qurux badan bishii mar la sameeyo.',
      },
    ],
    quizzes: [
      {
        title: 'Imtixaanka content-ka',
        description: 'Iftiin, script iyo algorithm.',
        passingScore: 60,
        afterLesson: 3,
        questions: [
          {
            prompt: 'Iftiinka ugu fiican ee duubista taleefanka waa?',
            explanation: 'Iftiinka daaqadda oo wejiga ku soo dhacaya waa ugu fudud oo ugu quruxsan.',
            answers: [
              { text: 'Iftiin daaqad oo wejiga ku soo dhacaya', correct: true },
              { text: 'Qorraxda toos ah' },
              { text: 'Iftiinka gadaashaada' },
              { text: 'Mugdi' },
            ],
          },
          {
            prompt: 'Immisa ilbiriqsi ayaa go’aamiya inuu qofku sii daawado?',
            explanation: 'Saddexda ilbiriqsi ee hore (hook) ayaa ugu muhiimsan.',
            answers: [{ text: '3', correct: true }, { text: '15' }, { text: '30' }, { text: '60' }],
          },
          {
            prompt: 'Calaamadaha algorithm-ku ugu qiimeeyo waa?',
            explanation: 'Wadaagista iyo keydinta ayaa muujinaya qiimo dhab ah, likes-ka wax ka badan.',
            answers: [
              { text: 'Likes oo keliya' },
              { text: 'Wadaag iyo keydin', correct: true },
              { text: 'Tirada hashtags' },
              { text: 'Dhererka muuqaalka' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'excel-for-business',
    title: 'Excel for Business — Reports, Dashboards and Decisions',
    subtitle: 'Turn raw numbers into reports your manager actually reads.',
    description:
      'An intermediate Excel course for people who already enter data but want to analyse it. You will learn lookup formulas, pivot tables, charts that communicate clearly, and how to build a one-page dashboard that updates itself. Includes a real sales dataset to practise on.',
    category: 'computer-skills',
    instructor: 'ilyaas-warsame',
    level: 'INTERMEDIATE',
    language: 'en',
    price: 1900,
    tags: ['excel', 'data', 'reporting', 'dashboard', 'business'],
    requirements: ['Microsoft Excel 2016 or newer (or Google Sheets).', 'Comfortable entering data and using SUM.'],
    outcomes: [
      'Use VLOOKUP/XLOOKUP and IF logic with confidence.',
      'Summarise thousands of rows with pivot tables.',
      'Clean messy data quickly.',
      'Build charts that make the point in three seconds.',
      'Assemble a one-page dashboard for monthly reporting.',
    ],
    lessons: [
      {
        title: 'How this course works and the dataset',
        section: 'Setup',
        durationMin: 7,
        isPreview: true,
        content:
          'You will work with a sample dataset: 1,200 rows of sales from a Mogadishu retail shop — date, branch, product, quantity, unit price, salesperson.\n\nDownload it from the resources of this lesson, and keep two copies: one raw, one you edit. Never edit your only copy of the raw data.',
        resources: [{ name: 'Sample sales dataset (CSV)', url: '/resources/sales-sample.txt', size: '42 KB' }],
      },
      {
        title: 'Cleaning messy data',
        section: 'Data',
        durationMin: 16,
        content:
          'The four fixes you need most:\n\n1. `TRIM()` removes stray spaces.\n2. `PROPER()`, `UPPER()`, `LOWER()` standardise text.\n3. Data → Text to Columns splits "Mogadishu-Hodan" into two fields.\n4. Data → Remove Duplicates.\n\nAlways add a helper column rather than overwriting the original values.',
      },
      {
        title: 'Logic: IF, IFS and nested conditions',
        section: 'Formulas',
        durationMin: 15,
        content:
          '```\n=IF(D2>1000, "High", "Normal")\n=IFS(D2>5000,"A", D2>1000,"B", TRUE,"C")\n=IF(AND(D2>1000, C2="Hodan"), "Priority", "")\n```\n\nIf a formula needs more than three nested IFs, use IFS or a lookup table instead — future you will thank you.',
      },
      {
        title: 'Lookups: VLOOKUP and XLOOKUP',
        section: 'Formulas',
        durationMin: 18,
        content:
          '```\n=VLOOKUP(A2, Products!$A$2:$C$50, 3, FALSE)\n=XLOOKUP(A2, Products!$A$2:$A$50, Products!$C$2:$C$50, "Not found")\n```\n\nAlways use FALSE (exact match) with VLOOKUP. Prefer XLOOKUP where available: it looks left, returns a default and does not break when columns move.',
      },
      {
        title: 'Pivot tables: answers in ten seconds',
        section: 'Analysis',
        durationMin: 19,
        content:
          'Insert → PivotTable. Then drag:\n\n- Rows: Product\n- Columns: Month\n- Values: Sum of Revenue\n- Filters: Branch\n\nQuestions a pivot answers instantly: best-selling product per branch, revenue trend by month, which salesperson leads. Refresh with right-click → Refresh when the data changes.',
      },
      {
        title: 'Charts that communicate',
        section: 'Analysis',
        durationMin: 14,
        content:
          'Match the chart to the question:\n\n- Comparison between categories → bar chart\n- Change over time → line chart\n- Part of a whole → stacked bar (avoid pie charts with more than four slices)\n\nRemove the chart junk: no 3D, no heavy gridlines, label directly where you can. Title the chart with the finding: "Hodan branch grew 24% in Q1", not "Chart 1".',
      },
      {
        title: 'Building a one-page dashboard',
        section: 'Reporting',
        durationMin: 20,
        content:
          'Structure:\n\n1. Top row: four KPI cells (revenue, orders, average order, growth).\n2. Left: trend line chart.\n3. Right: top-10 products bar chart.\n4. Slicers for branch and month.\n\nUse a separate "Data" sheet, a "Calc" sheet and a "Dashboard" sheet. Never mix raw data and presentation on one sheet.',
      },
    ],
    quizzes: [
      {
        title: 'Excel analysis check',
        description: 'Formulas, pivots and chart choice.',
        passingScore: 70,
        afterLesson: 4,
        questions: [
          {
            prompt: 'Which VLOOKUP argument guarantees an exact match?',
            explanation: 'FALSE (or 0) as the fourth argument requires an exact match; TRUE gives approximate results.',
            answers: [
              { text: 'TRUE' },
              { text: 'FALSE', correct: true },
              { text: '1' },
              { text: 'It is automatic' },
            ],
          },
          {
            prompt: 'Which chart is best for showing revenue change over 12 months?',
            explanation: 'A line chart shows a trend over time more clearly than bars or pies.',
            answers: [
              { text: 'Pie chart' },
              { text: 'Line chart', correct: true },
              { text: '3D column chart' },
              { text: 'Scatter plot' },
            ],
          },
          {
            prompt: 'What does TRIM() do?',
            explanation: 'TRIM removes extra spaces, the most common cause of failed lookups.',
            answers: [
              { text: 'Rounds numbers' },
              { text: 'Removes extra spaces from text', correct: true },
              { text: 'Deletes empty rows' },
              { text: 'Shortens a column' },
            ],
          },
          {
            prompt: 'Where should raw data live in a well-built workbook?',
            explanation: 'Keep raw data, calculations and presentation on separate sheets so nothing breaks silently.',
            answers: [
              { text: 'On the dashboard sheet' },
              { text: 'On its own sheet, separate from calculations and the dashboard', correct: true },
              { text: 'In a chart' },
              { text: 'In comments' },
            ],
          },
        ],
      },
    ],
  },
];

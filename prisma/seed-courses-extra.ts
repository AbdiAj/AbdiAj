import type { SeedCourse } from './seed-data';

/**
 * Second batch of catalogue content: the dedicated language, backend, design
 * and SEO tracks. Kept in its own file so the original catalogue stays intact.
 */
export const extraCourses: SeedCourse[] = [
  {
    slug: 'html-css-complete',
    title: 'HTML & CSS — Naqshadee Bog Kasta oo Websaydh ah',
    subtitle: 'Ka baro saldhigga ilaa layout casri ah oo Grid iyo Flexbox ah.',
    description:
      'Koorsadan waxay si qoto dheer u daboolaysaa HTML iyo CSS oo keliya. Waxaad baraneysaa qaab-dhismeedka semantic-ka ah, nidaamka box model, Flexbox, Grid, animation-ka, iyo sida loo dhiso naqshad taleefanka iyo kombiyuutarka labadaba u shaqeysa. Cashar kasta wuxuu leeyahay layli aad gacanta ku qorto.',
    category: 'web-development',
    instructor: 'cabdiraxmaan-xasan',
    level: 'BEGINNER',
    language: 'so',
    price: 0,
    featured: true,
    tags: ['html', 'css', 'flexbox', 'grid', 'responsive'],
    requirements: [
      'Kombiyuutar iyo browser casri ah.',
      'Tafatire koodh — Visual Studio Code (bilaash).',
      'Wax khibrad ah looma baahna.',
    ],
    outcomes: [
      'Qor HTML semantic ah oo helitaan (accessibility) leh.',
      'Fahan box model-ka, masaafada iyo cabbirada CSS.',
      'Dhis layout kasta adigoo isticmaalaya Flexbox iyo Grid.',
      'Ka dhig naqshadaada mid taleefanka ku habboon (mobile-first).',
      'Ku dar animation iyo transition fudud oo xirfad leh.',
    ],
    lessons: [
      {
        title: 'Semantic HTML: astaanta saxda ah meesheeda saxda ah',
        section: 'HTML',
        durationMin: 12,
        isPreview: true,
        content:
          'Astaan kasta waxay leedahay macne. Isticmaalka astaanta saxda ah wuxuu kordhiyaa SEO-da iyo helitaanka.\n\n```html\n<header>  <!-- madaxa bogga -->\n<nav>     <!-- liiska navigation-ka -->\n<main>    <!-- nuxurka ugu weyn, hal mar bogga -->\n<article> <!-- qoraal madax-bannaan -->\n<section> <!-- qayb leh cinwaan -->\n<aside>   <!-- macluumaad dhinac ah -->\n<footer>  <!-- cagta bogga -->\n```\n\nHa isticmaalin `<div>` meel kasta. Screen reader-ku wuxuu isticmaalaa astaamahan si uu isticmaalaha ugu hago bogga.',
      },
      {
        title: 'Box model: margin, border, padding, content',
        section: 'CSS aasaasi',
        durationMin: 14,
        content:
          'Element kastaa waa sanduuq afar lakab ah:\n\n- content — qoraalka ama sawirka\n- padding — meel bannaan oo gudaha ah\n- border — xariiqda\n- margin — meel bannaan oo dibadda ah\n\n```css\n* { box-sizing: border-box; }\n```\n\nXeerkan hal xariiq ah wuxuu ka dhigayaa in `width` ay ku jirto padding-ka iyo border-ka. Isticmaal marwalba mashruuc kasta — wuxuu kaa badbaadinayaa xisaab badan.',
      },
      {
        title: 'Selectors, specificity iyo doorsoomayaasha CSS',
        section: 'CSS aasaasi',
        durationMin: 15,
        content:
          'Kala sarreynta (specificity):\n\n1. Inline style (1000)\n2. ID `#main` (100)\n3. Class `.btn`, `[type="text"]`, `:hover` (10)\n4. Astaan `p`, `div` (1)\n\nHa isticmaalin `!important` marka aad dhibaato hesho — beddelkeeda hagaaji kala sarreynta.\n\nDoorsoomayaasha (custom properties):\n\n```css\n:root {\n  --brand: #1f47e0;\n  --radius: 14px;\n}\n\n.btn { background: var(--brand); border-radius: var(--radius); }\n```',
      },
      {
        title: 'Flexbox: hal cabbir, xakameyn buuxda',
        section: 'Layout',
        durationMin: 16,
        content:
          '```css\n.row {\n  display: flex;\n  gap: 16px;\n  align-items: center;      /* toosinta jiifka */\n  justify-content: space-between; /* qaybinta booska */\n  flex-wrap: wrap;          /* xariiq cusub marka boos yaraado */\n}\n\n.grow { flex: 1 1 0; }      /* qaado booska hadhay */\n.fixed { flex: 0 0 240px; }  /* ha isbeddelin */\n```\n\nXusuusnow: `min-width: 0` ku dar walxaha flex-ka haddii qoraalku ka baxsanayo — tani waa qaladka ugu badan ee layout-ka.',
      },
      {
        title: 'Grid: laba cabbir, naqshad dhab ah',
        section: 'Layout',
        durationMin: 16,
        content:
          '```css\n.cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));\n  gap: 24px;\n}\n\n.page {\n  display: grid;\n  grid-template-columns: 260px 1fr;\n  grid-template-areas: "side main";\n}\n```\n\n`auto-fill` + `minmax` waxay ku siinaysaa naqshad iskeed isu hagaajisa iyada oon media query loo baahnayn.',
      },
      {
        title: 'Responsive: mobile-first iyo cabbirada dabacsan',
        section: 'Layout',
        durationMin: 14,
        content:
          'Bilow taleefanka, ka dibna kordhi:\n\n```css\n.title { font-size: clamp(1.75rem, 4vw, 3rem); }\n\n@media (min-width: 768px)  { /* tablet */ }\n@media (min-width: 1024px) { /* laptop */ }\n```\n\n`clamp()` waxay siisaa qiime ugu yar, mid dabacsan iyo mid ugu badan — far isbeddesha shaashadda la jaanqaadaysa iyada oo aan media query badan loo baahnayn.',
      },
      {
        title: 'Transitions iyo animation xirfad leh',
        section: 'Dhammaystir',
        durationMin: 13,
        content:
          'Xeer: waxa la dhaqaajiyo waa `transform` iyo `opacity` oo keliya — kuwaas ayaa GPU-ga ku shaqeeya.\n\n```css\n.card {\n  transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s;\n}\n.card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px -16px rgba(16,24,40,.28); }\n\n@media (prefers-reduced-motion: reduce) {\n  * { transition-duration: .001ms !important; }\n}\n```\n\nMarwalba ixtiraam `prefers-reduced-motion` — dad badan ayaa u baahan.',
      },
      {
        title: 'Mashruuc: bog qiimaha (pricing page) oo dhammaystiran',
        section: 'Dhammaystir',
        durationMin: 20,
        content:
          'Dhis bog qiime saddex kaarar ah:\n\n1. Grid `auto-fit` oo isu hagaajiya.\n2. Kaarka dhexe waa la muujiyaa (badge + border).\n3. Liis astaan saxan leh.\n4. Badhan hover leh.\n5. Taleefanka: hal tiir; kombiyuutarka: saddex.\n\nHubi: ma jiro overflow toosan 360px, farta ugu yar 16px, kala duwanaanta midabku ugu yaraan 4.5:1.',
        resources: [{ name: 'CSS layout cheat sheet', url: '/resources/css-cheatsheet.txt', size: '9 KB' }],
      },
    ],
    quizzes: [
      {
        title: 'Imtixaanka HTML & CSS',
        description: 'Semantic HTML, box model, Flexbox iyo Grid.',
        passingScore: 70,
        afterLesson: 4,
        questions: [
          {
            prompt: 'Maxay `box-sizing: border-box` samaysaa?',
            explanation: 'Waxay ka dhigaysaa in padding-ka iyo border-ku ku jiraan `width`-ka la dhigay.',
            answers: [
              { text: 'Waxay padding-ka iyo border-ka ku darsataa width-ka', correct: true },
              { text: 'Waxay tirtirtaa border-ka' },
              { text: 'Waxay ka dhigtaa element-ka flex' },
              { text: 'Waxay kordhisaa margin-ka' },
            ],
          },
          {
            prompt: 'Kee ayaa ugu habboon safaf iyo tiirar isku mar?',
            explanation: 'Grid waa laba-cabbir; Flexbox waa hal-cabbir.',
            answers: [
              { text: 'CSS Grid', correct: true },
              { text: 'Flexbox' },
              { text: 'float' },
              { text: 'position: absolute' },
            ],
          },
          {
            prompt: 'Qoraalku wuu ka baxsanayaa element flex ah. Waa maxay xalka ugu badan?',
            explanation: 'Walxaha flex-ka waxay leeyihiin `min-width: auto`; `min-width: 0` ayaa u ogolaanaysa inay yaraadaan.',
            answers: [
              { text: 'Ku dar `min-width: 0`', correct: true },
              { text: 'Ku dar `!important`' },
              { text: 'Beddel `display: block`' },
              { text: 'Yaree font-size-ka' },
            ],
          },
          {
            prompt: 'Waa maxay hantida ugu wanaagsan ee la dhaqaajiyo (animate)?',
            explanation: 'transform iyo opacity ayaa GPU-ga ku shaqeeya, mana keenaan reflow.',
            answers: [
              { text: 'transform iyo opacity', correct: true },
              { text: 'width iyo height' },
              { text: 'margin iyo padding' },
              { text: 'top iyo left' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'javascript-from-zero',
    title: 'JavaScript from Zero to Confident',
    subtitle: 'Learn the language of the web by building small, working programs.',
    description:
      'A focused JavaScript course for people who can write HTML and CSS but freeze when it comes to logic. You will learn values and types, control flow, arrays and objects, functions, the DOM, events, asynchronous code and fetch — each through a small program you actually run. By the end you can build interactive interfaces without copying snippets you do not understand.',
    category: 'web-development',
    instructor: 'cabdiraxmaan-xasan',
    level: 'BEGINNER',
    language: 'en',
    price: 1200,
    compareAtPrice: 2400,
    featured: true,
    tags: ['javascript', 'dom', 'async', 'fetch', 'frontend'],
    requirements: [
      'Basic HTML and CSS (you can build a static page).',
      'A browser and a code editor — nothing else to install.',
    ],
    outcomes: [
      'Use values, types, conditions and loops with confidence.',
      'Work with arrays and objects using map, filter and reduce.',
      'Read and change the page with the DOM, and handle events.',
      'Write asynchronous code with promises and async/await.',
      'Fetch data from an API and render it, including errors and loading.',
    ],
    lessons: [
      {
        title: 'Values, types and the console',
        section: 'Foundations',
        durationMin: 12,
        isPreview: true,
        content:
          'Open DevTools (F12) → Console. Everything below runs there.\n\n```js\ntypeof "Baro";   // "string"\ntypeof 42;        // "number"\ntypeof true;      // "boolean"\ntypeof undefined; // "undefined"\ntypeof null;      // "object"  (a famous language bug)\ntypeof [1, 2];    // "object"  (arrays are objects)\n```\n\nUse `const` by default, `let` when a value changes, and never `var` in new code.',
      },
      {
        title: 'Conditions, loops and truthiness',
        section: 'Foundations',
        durationMin: 14,
        content:
          '```js\nconst score = 72;\nconst grade = score >= 70 ? "pass" : "retake";\n\nfor (const item of ["html", "css", "js"]) console.log(item);\n\n// Falsy values — memorise these six:\n// false, 0, "", null, undefined, NaN\nif (!user?.name) console.log("no name");\n```\n\n`??` returns the right side only for null/undefined, while `||` also does it for 0 and "". That difference causes real bugs.',
      },
      {
        title: 'Arrays: map, filter, reduce',
        section: 'Data',
        durationMin: 16,
        content:
          '```js\nconst courses = [\n  { title: "HTML & CSS", price: 0 },\n  { title: "JavaScript", price: 1200 },\n  { title: "React", price: 2900 },\n];\n\nconst titles = courses.map((c) => c.title);\nconst paid   = courses.filter((c) => c.price > 0);\nconst total  = courses.reduce((sum, c) => sum + c.price, 0);\n```\n\nThese three cover most day-to-day data work. They return new arrays and never modify the original — that predictability is the whole point.',
      },
      {
        title: 'Objects, destructuring and spread',
        section: 'Data',
        durationMin: 14,
        content:
          '```js\nconst student = { name: "Amina", city: "Muqdisho", progress: 40 };\n\nconst { name, progress } = student;          // destructuring\nconst updated = { ...student, progress: 65 }; // copy + change\n\nfor (const [key, value] of Object.entries(student)) {\n  console.log(key, value);\n}\n```\n\nSpread copies one level deep. For nested objects, copy the nested part too, or you will change data you did not intend to.',
      },
      {
        title: 'Functions, scope and closures',
        section: 'Logic',
        durationMin: 15,
        content:
          '```js\nfunction counter() {\n  let count = 0;             // kept alive by the closure\n  return () => (count += 1);\n}\n\nconst next = counter();\nnext(); // 1\nnext(); // 2\n```\n\nA closure is just a function remembering the variables where it was created. It is how a "private" value works in JavaScript.',
      },
      {
        title: 'The DOM and events',
        section: 'The page',
        durationMin: 17,
        content:
          '```js\nconst form = document.querySelector("#search");\nconst list = document.querySelector("#results");\n\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n  const query = new FormData(form).get("q");\n  list.innerHTML = "";\n  for (const item of search(query)) {\n    const li = document.createElement("li");\n    li.textContent = item.title;\n    list.append(li);\n  }\n});\n```\n\nPrefer `textContent` over `innerHTML` for user data — that one habit prevents most XSS bugs.',
      },
      {
        title: 'Promises, async/await and fetch',
        section: 'Async',
        durationMin: 18,
        content:
          '```js\nasync function loadCourses() {\n  const status = document.querySelector("#status");\n  status.textContent = "Loading…";\n  try {\n    const response = await fetch("/api/courses?limit=6");\n    if (!response.ok) throw new Error(`HTTP ${response.status}`);\n    const data = await response.json();\n    render(data.courses);\n    status.textContent = "";\n  } catch (error) {\n    status.textContent = "Could not load courses. Please try again.";\n    console.error(error);\n  }\n}\n```\n\nEvery fetch needs three states: loading, success and failure. Skipping the third is what makes an app feel broken.',
      },
      {
        title: 'Project: a live course search',
        section: 'Project',
        durationMin: 20,
        content:
          'Build a search box that queries this platform\'s own public API:\n\n1. Input with a 300ms debounce.\n2. `fetch("/api/courses?q=" + encodeURIComponent(query))`.\n3. Render cards: title, instructor, price.\n4. Show loading, empty and error states.\n5. Keyboard: Enter searches, Escape clears.\n\nThe endpoint is real — `/api/courses` on this site returns published courses as JSON.',
        resources: [{ name: 'JavaScript exercises', url: '/resources/js-exercises.txt', size: '11 KB' }],
      },
    ],
    quizzes: [
      {
        title: 'JavaScript essentials check',
        description: 'Types, arrays, the DOM and async code.',
        passingScore: 70,
        afterLesson: 5,
        questions: [
          {
            prompt: 'What does [1, 2, 3].map((n) => n * 2) return?',
            explanation: 'map returns a new array with the callback applied to each item.',
            answers: [
              { text: '[2, 4, 6]', correct: true },
              { text: '[1, 2, 3]' },
              { text: '12' },
              { text: 'undefined' },
            ],
          },
          {
            prompt: 'Which operator falls back only for null or undefined?',
            explanation: '?? ignores falsy values like 0 and "", unlike ||.',
            answers: [{ text: '??', correct: true }, { text: '||' }, { text: '&&' }, { text: '?:' }],
          },
          {
            prompt: 'Why prefer textContent over innerHTML for user input?',
            explanation: 'textContent inserts text, never markup, so injected scripts cannot run.',
            answers: [
              { text: 'It prevents script injection (XSS)', correct: true },
              { text: 'It is shorter to type' },
              { text: 'It supports emoji' },
              { text: 'It is required by React' },
            ],
          },
          {
            prompt: 'Which three states should every data fetch handle?',
            explanation: 'Loading, success and error — omitting error handling is what makes apps feel broken.',
            answers: [
              { text: 'Loading, success, error', correct: true },
              { text: 'Start, middle, end' },
              { text: 'Open, closed, pending' },
              { text: 'Request, response, cache' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'backend-development-node',
    title: 'Backend Development with Node.js and PostgreSQL',
    subtitle: 'Build the API, database and auth behind a real application.',
    description:
      'Move from front-end pages to the server. You will design a relational schema, build a REST API with Node.js, store data in PostgreSQL, hash passwords and issue sessions, validate every input, and deploy the result. The examples mirror how this very platform is built, so nothing is theoretical.',
    category: 'web-development',
    instructor: 'cabdiraxmaan-xasan',
    level: 'INTERMEDIATE',
    language: 'en',
    price: 2900,
    tags: ['nodejs', 'api', 'postgresql', 'prisma', 'auth', 'backend'],
    requirements: [
      'Comfortable with JavaScript (functions, promises, async/await).',
      'Node.js 18+ and PostgreSQL installed locally.',
      'A terminal and a code editor.',
    ],
    outcomes: [
      'Design a relational schema with sensible keys and indexes.',
      'Build REST endpoints with proper status codes and validation.',
      'Query PostgreSQL safely through an ORM.',
      'Hash passwords and issue signed session cookies.',
      'Handle errors, logging and environment configuration for production.',
    ],
    lessons: [
      {
        title: 'What the backend is actually responsible for',
        section: 'Foundations',
        durationMin: 10,
        isPreview: true,
        content:
          'The browser can be edited by anyone. So the server owns:\n\n1. The truth — the database is the only real state.\n2. Authorisation — who may read or change what.\n3. Validation — never trust input, even from your own form.\n4. Secrets — API keys never reach the client.\n\nA rule worth memorising: any check you only do in the browser is a suggestion, not a rule.',
      },
      {
        title: 'Designing the schema',
        section: 'Data',
        durationMin: 17,
        content:
          'Model the nouns and the relationships between them:\n\n```prisma\nmodel User {\n  id           String       @id @default(cuid())\n  email        String       @unique\n  passwordHash String\n  enrollments  Enrollment[]\n}\n\nmodel Enrollment {\n  userId   String\n  courseId String\n  user     User   @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@unique([userId, courseId])   // one enrollment per student per course\n  @@index([courseId])            // fast "who is on this course?"\n}\n```\n\nUnique constraints are business rules the database will enforce even when your code has a bug.',
      },
      {
        title: 'REST endpoints and status codes',
        section: 'API',
        durationMin: 16,
        content:
          'Use the verbs and codes people expect:\n\n- `GET /api/courses` → 200 with a list\n- `POST /api/courses` → 201 with the created resource\n- `GET /api/courses/:id` → 200, or 404 when missing\n- `PATCH /api/courses/:id` → 200\n- `DELETE /api/courses/:id` → 204\n- Bad input → 400. Not signed in → 401. Signed in but not allowed → 403.\n\nReturning 200 with `{ "error": ... }` makes clients guess. Use the status code.',
      },
      {
        title: 'Validation at the boundary',
        section: 'API',
        durationMin: 15,
        content:
          '```ts\nimport { z } from "zod";\n\nconst schema = z.object({\n  title: z.string().trim().min(4).max(160),\n  price: z.coerce.number().int().min(0),\n  published: z.coerce.boolean().optional(),\n});\n\nconst parsed = schema.safeParse(await request.json());\nif (!parsed.success) return Response.json({ error: "Invalid input" }, { status: 400 });\n```\n\nValidate once, at the edge, then trust the typed value inside. Never scatter `if (!x)` checks through the codebase.',
      },
      {
        title: 'Passwords and sessions',
        section: 'Auth',
        durationMin: 18,
        content:
          '```ts\nimport bcrypt from "bcryptjs";\n\nconst passwordHash = await bcrypt.hash(password, 12);   // registration\nconst ok = await bcrypt.compare(password, user.passwordHash); // login\n```\n\nThen issue a signed cookie:\n\n```ts\ncookies().set("session", token, {\n  httpOnly: true,   // JavaScript cannot read it\n  secure: true,     // HTTPS only\n  sameSite: "lax",  // basic CSRF protection\n  maxAge: 60 * 60 * 24 * 30,\n});\n```\n\nNever store the role in the cookie alone and trust it for sensitive checks — read it from the database.',
      },
      {
        title: 'Errors, logging and configuration',
        section: 'Production',
        durationMin: 14,
        content:
          'Three habits that keep a service debuggable:\n\n1. Fail loudly at boot. If `DATABASE_URL` is missing, crash immediately — do not run half-configured.\n2. Log the request id, route and duration; never log passwords or tokens.\n3. Return a generic message to the client and the detail to your logs. Stack traces in a response are a gift to an attacker.\n\n```ts\nif (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET is required");\n```',
      },
      {
        title: 'Migrations and deployment',
        section: 'Production',
        durationMin: 15,
        content:
          'Development vs production:\n\n```bash\nnpx prisma migrate dev --name add_certificates   # writes a migration\nnpx prisma migrate deploy                         # applies it in production\n```\n\nChecklist before going live:\n\n1. Environment variables set on the host, not in the repo.\n2. Migrations applied before the new code starts serving.\n3. A health endpoint your platform can poll.\n4. Backups scheduled and restored once as a test — an untested backup is not a backup.',
        resources: [{ name: 'Backend production checklist', url: '/resources/deploy-checklist.txt', size: '9 KB' }],
      },
    ],
    quizzes: [
      {
        title: 'Backend fundamentals check',
        description: 'Schema design, status codes, validation and auth.',
        passingScore: 70,
        afterLesson: 4,
        questions: [
          {
            prompt: 'A signed-in user requests something they are not allowed to see. Which status?',
            explanation: '401 means "not authenticated"; 403 means "authenticated but not permitted".',
            answers: [
              { text: '403 Forbidden', correct: true },
              { text: '401 Unauthorized' },
              { text: '404 Not Found' },
              { text: '400 Bad Request' },
            ],
          },
          {
            prompt: 'Where must input validation happen?',
            explanation: 'The browser can be bypassed entirely, so the server must validate too.',
            answers: [
              { text: 'On the server, even if the form also validates', correct: true },
              { text: 'Only in the browser, for speed' },
              { text: 'Only in the database' },
              { text: 'Nowhere, TypeScript covers it' },
            ],
          },
          {
            prompt: 'Why store a bcrypt hash instead of the password?',
            explanation: 'A slow one-way hash means a stolen database still does not reveal passwords.',
            answers: [
              { text: 'A leaked database still does not expose passwords', correct: true },
              { text: 'It makes login faster' },
              { text: 'It compresses the password' },
              { text: 'It is required by HTTP' },
            ],
          },
          {
            prompt: 'What does @@unique([userId, courseId]) guarantee?',
            explanation: 'The database itself refuses a second enrollment for the same pair, even if the code has a bug.',
            answers: [
              { text: 'A student can only enroll once per course', correct: true },
              { text: 'Enrollments are sorted' },
              { text: 'The course cannot be deleted' },
              { text: 'The query runs faster only' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'programming-fundamentals',
    title: 'Programming Fundamentals — Sida Kombiyuutarku u Fikiro',
    subtitle: 'Fahan mabaadi’da barnaamij-samaynta ka hor inta aanad luqad dooran.',
    description:
      'Koorsadan ma aha mid luqad gaar ah, waa mid fikirka barnaamij-samaynta ku bareysa: sida dhibaato loo kala jajabiyo, sida xogta loo qaabeeyo, sida algorithm loo qoro, iyo sida khaladaadka loo raadiyo. Tusaalayaasha waxaa lagu qoraa qaab fudud oo luqad kasta lagu tarjumi karo — Python, JavaScript ama mid kale.',
    category: 'programming',
    instructor: 'ilyaas-warsame',
    level: 'BEGINNER',
    language: 'so',
    price: 0,
    tags: ['programming', 'algorithms', 'logic', 'problem solving'],
    requirements: ['Kombiyuutar iyo dulqaad.', 'Wax luqad barnaamijeed ah looma baahna.'],
    outcomes: [
      'Kala jajab dhibaato weyn tallaabooyin yaryar.',
      'Qor algorithm cad oo la tijaabin karo.',
      'Dooro qaab-xog ku habboon (liis, qaamuus, safaf).',
      'Fahan xawaaraha algorithm-ka (Big-O) si fudud.',
      'Raadi oo saxi khaladaadka si nidaamsan.',
    ],
    lessons: [
      {
        title: 'Waa maxay barnaamij?',
        section: 'Fikirka',
        durationMin: 10,
        isPreview: true,
        content:
          'Barnaamij waa tallaabooyin sax ah oo kombiyuutarku raaco. Kombiyuutarku wax ma qiyaaso — wuxuu sameeyaa waxa aad tidhi, ma aha waxa aad ula jeeday.\n\nTusaale: "Samee shaah" ma aha tallaabo cad. Kani waa mid cad:\n\n1. Buuxi kildhiga biyo.\n2. Kariya ilaa uu karkaro.\n3. Ku shub koobka shaaha.\n4. Ku dar sonkorta haddii loo baahan yahay.\n\nBarnaamij-samayntu waa awoodda aad wax uga dhigto tallaabo cad.',
      },
      {
        title: 'Doorsoomayaal, nooc iyo hawlo',
        section: 'Fikirka',
        durationMin: 13,
        content:
          'Doorsoome waa sanduuq magac leh oo qiime hayo.\n\n```\nmagac = "Amina"        (qoraal)\nda = 26                 (tiro)\nardayBaa = true         (run/been)\n```\n\nHawl (function) waa tallaabooyin magac la siiyay:\n\n```\nhawl celceli(tirooyin):\n    wadar = 0\n    ku celi tiro kasta oo tirooyin ku jira:\n        wadar = wadar + tiro\n    soo celi wadar / tirada(tirooyin)\n```\n\nHal hawl, hal shaqo. Haddii magaca hawshu leeyahay "iyo", laba hawl ayay tahay.',
      },
      {
        title: 'Shuruudo iyo wareegyo',
        section: 'Xakameynta',
        durationMin: 14,
        content:
          '```\nhaddii dhibco >= 70:\n    daabac "Waad gudubtay"\nhaddii kale:\n    daabac "Dib u tijaabi"\n\nku celi arday kasta oo fasalka ku jira:\n    daabac arday.magac\n```\n\nWareeg kastaa wuxuu u baahan yahay dhammaad — haddii kale barnaamijku weligiis ma joogsanayo. Marwalba iswaydii: "Maxaa joojinaya wareeggan?"',
      },
      {
        title: 'Qaab-xogeedka: liis, qaamuus, safaf',
        section: 'Xogta',
        durationMin: 16,
        content:
          '- Liis (array): kala dambeyn leh — `["html", "css", "js"]`\n- Qaamuus (map): furaha → qiime — `{ "magac": "Amina", "da": 26 }`\n- Safaf (queue): kii ugu horreeyay ayaa hore u baxa\n- Tuulmo (stack): kii ugu dambeeyay ayaa hore u baxa\n\nDoorashada saxda ah ee qaab-xogeedku waxay ka dhigtaa koodhka mid fudud. Haddii aad wax ku raadinayso magac, isticmaal qaamuus, ma aha liis.',
      },
      {
        title: 'Algorithm iyo xawaaraha (Big-O si fudud)',
        section: 'Xogta',
        durationMin: 15,
        content:
          'Su’aashu waa: "Marka xogtu labanlaabanto, waqtigu immisa jeer ayuu kordhayaa?"\n\n- O(1) — isku waqti had iyo jeer (helitaan qaamuus)\n- O(n) — waqtigu wuxuu la kordho xogta (raadin liis)\n- O(n²) — laba wareeg oo isku dhex jira (way liidataa xog weyn)\n\nTusaale: raadinta 1,000,000 shay:\n- O(n) — 1,000,000 tallaabo\n- O(log n) — 20 tallaabo (binary search, xogtu waa kala hor martaa)',
      },
      {
        title: 'Khaladaadka: sida loo raadiyo',
        section: 'Debugging',
        durationMin: 14,
        content:
          'Habka nidaamsan:\n\n1. Ku celi khaladka — haddii aadan ku celin karin, ma saxi kartid.\n2. Yaree — jar koodhka ilaa ugu yaraan ee khaladku ka muuqdo.\n3. Daabac qiimayaasha (`print`) meelaha muhiimka ah.\n4. Weydii: "Maxaan filayay? Maxaa dhacay?"\n5. Hal wax beddel mar kasta, ka dibna tijaabi.\n\nQaladka ugu badan ee bilowga: la yaabo in koodhku "aan shaqeynayn" iyadoo runtii uu sameynayo si sax ah waxa la qoray.',
      },
      {
        title: 'Mashruuc: qor algorithm dhab ah',
        section: 'Mashruuca',
        durationMin: 16,
        content:
          'Qor (luqad kasta) barnaamij:\n\n1. Qaata liis dhibcood ardayda.\n2. Xisaabi celceliska, kan ugu sarreeya iyo kan ugu hooseeya.\n3. Kala saar ardayda gudubtay iyo kuwa aan gudbin (70%).\n4. Daabac warbixin nadiif ah.\n5. Ka hortag khaladaadka: liis madhan, dhibco qalad ah.\n\nMarka aad dhammayso, dib u qor adigoo isticmaalaya hawlo yaryar — waa layliga ugu qiimaha badan koorsadan.',
      },
    ],
    quizzes: [
      {
        title: 'Imtixaanka mabaadi’da',
        description: 'Fikirka, qaab-xogeedka iyo xawaaraha.',
        passingScore: 60,
        afterLesson: 3,
        questions: [
          {
            prompt: 'Waxaad rabtaa inaad qof ku hesho magaciisa si degdeg ah. Qaab-xogeedkee?',
            explanation: 'Qaamuus (map) wuxuu bixiyaa helitaan O(1) adigoo isticmaalaya fure.',
            answers: [
              { text: 'Qaamuus (map)', correct: true },
              { text: 'Liis (array)' },
              { text: 'Tuulmo (stack)' },
              { text: 'Safaf (queue)' },
            ],
          },
          {
            prompt: 'O(1) macnaheedu waa?',
            explanation: 'Waqtigu isma beddelo xitaa haddii xogtu weynaato.',
            answers: [
              { text: 'Isku waqti had iyo jeer', correct: true },
              { text: 'Hal ilbiriqsi' },
              { text: 'Waqtigu wuu labanlaabmayaa' },
              { text: 'Hal tallaabo oo keliya sannadkii' },
            ],
          },
          {
            prompt: 'Tallaabada ugu horreysa ee debugging waa?',
            explanation: 'Haddii aadan khaladka ku celin karin, ma xaqiijin kartid inaad saxday.',
            answers: [
              { text: 'Ku celi khaladka', correct: true },
              { text: 'Dib u qor koodhka oo dhan' },
              { text: 'Beddel luqadda' },
              { text: 'Ku dar koodh badan' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'ui-ux-design-essentials',
    title: 'UI/UX Design Essentials — From Research to Prototype',
    subtitle: 'Design interfaces people understand on the first try.',
    description:
      'A practical UI/UX course for designers and developers. You will learn how to research what users actually need, structure information, wireframe, build a small design system, prototype in Figma, and test with five people. Every lesson ends with something you add to a portfolio case study.',
    category: 'ui-ux-design',
    instructor: 'hodan-maxamed',
    level: 'INTERMEDIATE',
    language: 'en',
    price: 2400,
    compareAtPrice: 3900,
    featured: true,
    tags: ['ui', 'ux', 'figma', 'design system', 'prototyping', 'usability'],
    requirements: [
      'A free Figma account.',
      'Basic visual design sense — this course teaches the process, not the software menus.',
    ],
    outcomes: [
      'Run a short user interview and turn answers into requirements.',
      'Structure content so people find things without instructions.',
      'Wireframe fast and iterate before touching colour.',
      'Build a small design system: type scale, spacing, colour, components.',
      'Prototype and run a five-person usability test.',
    ],
    lessons: [
      {
        title: 'UX is not decoration',
        section: 'Research',
        durationMin: 11,
        isPreview: true,
        content:
          'UI is what it looks like. UX is whether it works.\n\nThree questions before any pixel:\n\n1. Who is this for, specifically?\n2. What are they trying to finish?\n3. What is in their way right now?\n\nA beautiful screen that hides the "Enroll" button has failed. A plain screen that gets someone enrolled in two taps has succeeded.',
      },
      {
        title: 'Interviews that produce real answers',
        section: 'Research',
        durationMin: 15,
        content:
          'Ask about the past, not the future. "Would you use this?" gets a polite yes; "Tell me about the last time you tried to learn something online" gets the truth.\n\nA five-question script:\n\n1. Walk me through the last time you did X.\n2. What was the most annoying part?\n3. What did you try instead?\n4. How do you decide it is worth paying for?\n5. Who else is involved in that decision?\n\nFive interviews find most of the problems. Ten rarely find twice as many.',
      },
      {
        title: 'Information architecture and flows',
        section: 'Structure',
        durationMin: 16,
        content:
          'Write the flow as sentences before you draw:\n\n"A visitor lands on Home → searches a topic → opens a course → checks the curriculum and price → signs up → lands in the first lesson."\n\nThen check each step for: what does the person need to know here, and what is the single next action? If a screen has more than one primary action, it has none.',
      },
      {
        title: 'Wireframes: decide structure before style',
        section: 'Structure',
        durationMin: 14,
        content:
          'Work in grey boxes for as long as you can bear. Colour hides structural problems.\n\nRules that keep wireframes useful:\n\n- Real content, not "Lorem ipsum" — fake text hides overflow bugs.\n- Longest and shortest cases: a 90-character course title and a 12-character one.\n- Empty, loading and error states drawn as separate frames.\n\nMost design rework comes from skipping the empty state.',
      },
      {
        title: 'A design system that fits on one page',
        section: 'Visual',
        durationMin: 17,
        content:
          'You need less than you think:\n\n- Type scale: 12, 14, 16, 20, 24, 32, 48\n- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64\n- Colour: one brand, one accent, one success, one danger, five neutrals\n- Radius: 8 / 14 / 20\n- Two shadows: card and lifted\n\nEverything else is a combination. Consistency is what makes work look professional — not novelty.',
      },
      {
        title: 'Accessible by default',
        section: 'Visual',
        durationMin: 15,
        content:
          'Non-negotiables:\n\n- Text contrast at least 4.5:1 (3:1 for large text).\n- Touch targets at least 44×44px.\n- Never use colour alone to signal state — pair it with an icon or text.\n- Every interactive element has a visible focus ring.\n- Motion respects `prefers-reduced-motion`.\n\nAccessible design is not a separate deliverable; it is what "finished" means.',
      },
      {
        title: 'Prototype and test with five people',
        section: 'Validation',
        durationMin: 16,
        content:
          'In Figma, link frames for one flow only — the one you are testing.\n\nRunning the test:\n\n1. Give a task, not instructions: "Find a free course on design and start it."\n2. Stay quiet. Silence is data.\n3. Note where they hesitate, not what they say they like.\n4. Stop at five participants; fix, then test again.\n\nWrite the result as: task, success rate, three problems, three fixes. That page is your portfolio case study.',
        resources: [{ name: 'Usability test script', url: '/resources/usability-test.txt', size: '8 KB' }],
      },
    ],
    quizzes: [
      {
        title: 'UI/UX check',
        description: 'Research, structure, systems and accessibility.',
        passingScore: 70,
        afterLesson: 4,
        questions: [
          {
            prompt: 'Which interview question produces the most reliable answer?',
            explanation: 'Asking about past behaviour avoids the politeness bias of hypothetical questions.',
            answers: [
              { text: '"Walk me through the last time you tried to learn online."', correct: true },
              { text: '"Would you use this app?"' },
              { text: '"Do you like this design?"' },
              { text: '"Would you pay $10 for this?"' },
            ],
          },
          {
            prompt: 'What is the minimum text contrast ratio for normal body text?',
            explanation: 'WCAG AA requires 4.5:1 for normal text and 3:1 for large text.',
            answers: [{ text: '4.5:1', correct: true }, { text: '1.5:1' }, { text: '2:1' }, { text: '10:1' }],
          },
          {
            prompt: 'Why use real content in wireframes?',
            explanation: 'Placeholder text hides overflow, truncation and empty-state problems.',
            answers: [
              { text: 'It exposes overflow and edge cases early', correct: true },
              { text: 'It looks more impressive' },
              { text: 'It is faster to type' },
              { text: 'It helps SEO' },
            ],
          },
          {
            prompt: 'How many participants find most usability problems?',
            explanation: 'Around five participants surface the majority of issues; iterate rather than scale up.',
            answers: [{ text: 'About 5', correct: true }, { text: '1' }, { text: '25' }, { text: '100' }],
          },
        ],
      },
    ],
  },
  {
    slug: 'seo-fundamentals',
    title: 'SEO — Sida Google Loo Helo Websaydhkaaga',
    subtitle: 'Ka bilow eber ilaa bog ku soo baxa natiijooyinka raadinta.',
    description:
      'Koorsadan waxay ku bareysaa SEO-da si la taaban karo: sida ereyada la raadiyo (keywords) loo helo, sida bogga farsamada loo hagaajiyo, sida qoraal Google jecel yahay loo qoro, iyo sida natiijada loo cabbiro Google Search Console. Tusaalayaasha waxay ku saabsan yihiin ganacsi Soomaaliyeed oo dhab ah.',
    category: 'seo',
    instructor: 'yuusuf-cali-nuur',
    level: 'BEGINNER',
    language: 'so',
    price: 1200,
    tags: ['seo', 'google', 'keywords', 'content', 'analytics'],
    requirements: [
      'Websaydh ama bog ganacsi (xitaa mid yar).',
      'Akoon Google ah oo aad Search Console ku isticmaasho.',
    ],
    outcomes: [
      'Hel ereyada dadku raadiyaan ee ganacsigaaga khuseeya.',
      'Hagaaji cinwaanka, sharaxaadda iyo qaab-dhismeedka bogga.',
      'Qor qoraal jawaab u ah su’aasha raadinta.',
      'Xalli arrimaha farsamada: xawaare, taleefan, sitemap.',
      'Cabbir natiijada Google Search Console.',
    ],
    lessons: [
      {
        title: 'Sida Google u shaqeyso',
        section: 'Aasaaska',
        durationMin: 11,
        isPreview: true,
        content:
          'Saddex tallaabo:\n\n1. Crawl — Googlebot wuxuu booqdaa boggaaga.\n2. Index — wuxuu kaydiyaa nuxurka.\n3. Rank — wuxuu kala doortaa marka la raadiyo.\n\nSaddexdaba waa in la gaaro. Bog aan la crawl-gareyn weligiis kama soo bixi doono natiijooyinka. Hubi `robots.txt` iyo `sitemap.xml` — labaduba waxay ku jiraan madashan (`/robots.txt`, `/sitemap.xml`).',
      },
      {
        title: 'Ereyada la raadiyo (keyword research)',
        section: 'Nuxurka',
        durationMin: 15,
        content:
          'Ha qiyaasin — cabbir.\n\nQalab bilaash ah:\n- Google autocomplete (waxa dadku qoraan)\n- "People also ask" ee natiijooyinka\n- Google Search Console → Queries (haddii bog aad leedahay)\n\nDooro ereyo:\n- Ujeedo leh: "koorso web development Muqdisho" ka fiican "web"\n- Tartan yar: erayo dheer (3–5 eray) ayaa kuu fudud\n\nQor liis 20 eray ah, ka dibna hal bog hal eray gaar ah u qoondee.',
      },
      {
        title: 'On-page SEO: cinwaan, meta iyo qaab-dhismeed',
        section: 'Nuxurka',
        durationMin: 16,
        content:
          '```html\n<title>Koorso Web Development Af-Soomaali | Baro Academy</title>\n<meta name="description" content="Baro HTML, CSS iyo JavaScript Af-Soomaali. Bilaash ku bilow, shahaado hel.">\n<link rel="canonical" href="https://example.so/courses/web-development">\n```\n\nXeerar:\n- `<title>`: 50–60 xaraf, erayga muhiimka ah hore\n- `description`: 140–160 xaraf, jawaab iyo tallaabo\n- Hal `<h1>` bog kasta\n- URL gaaban oo la akhrin karo: `/courses/web-development`, ma aha `/p?id=42`',
      },
      {
        title: 'Qoraal jawaab bixiya',
        section: 'Nuxurka',
        durationMin: 15,
        content:
          'Google wuxuu doortaa bogga ugu si fiican uga jawaaba su’aasha.\n\nQaabka:\n1. Jawaabta kooban 2–3 jumlado bogga bilowgiisa.\n2. Ka dibna faahfaahin, tusaalayaal, sawirro.\n3. Cinwaanno hoose (H2/H3) oo su’aalo ah.\n4. Xiriiriye gudaha ah (internal links) bogagga kale.\n\nQoraal 300 eray oo jawaab bixiya wuu ka fiican yahay 2,000 eray oo aan waxba sheegin.',
      },
      {
        title: 'Farsamada: xawaare, taleefan, structured data',
        section: 'Farsamada',
        durationMin: 16,
        content:
          'Hubi:\n\n- Xawaaraha: sawirrada yaree (WebP/AVIF), lazy-load ku dar\n- Taleefanka: naqshaddu waa inay taleefanka ku shaqeysaa (Google mobile-first ayuu index-gareeyaa)\n- HTTPS: waajib\n- Structured data (JSON-LD): sheeg waxa bogga yahay\n\n```json\n{ "@context": "https://schema.org", "@type": "Course",\n  "name": "Web Development Fundamentals",\n  "provider": { "@type": "Organization", "name": "Baro Academy" } }\n```\n\nMadashan waxay isticmaashaa Course, Person iyo FAQPage schema — eeg isha bogga si aad u aragto.',
      },
      {
        title: 'Cabbiraadda: Google Search Console',
        section: 'Cabbiraad',
        durationMin: 14,
        content:
          'Isku xir bogaaga Search Console (bilaash), ka dibna bil kasta eeg:\n\n- Impressions — immisa jeer ayaa la arkay\n- Clicks — immisa jeer ayaa la gujiyay\n- CTR — boqolkiiba gujinta (haddii ay hooseyso, cinwaanka beddel)\n- Position — meelaynta celceliska ah\n\nTalo dhab ah: bogagga meelaha 8–20 jooga ayaa ugu fudud in kor loo qaado. Cusbooneysii qoraalkooda oo ku dar xiriiriye gudaha ah.',
      },
      {
        title: 'SEO maxalli ah (local SEO)',
        section: 'Cabbiraad',
        durationMin: 13,
        content:
          'Ganacsiga goobta leh:\n\n1. Abuur Google Business Profile (bilaash).\n2. Buuxi: magac, cinwaan, telefoon, saacado, sawirro.\n3. Ka codso macaamiisha faallo (reviews) — waa astaanta ugu xoogan.\n4. Isku mid ka dhig magaca, cinwaanka iyo telefoonka meel kasta oo internetka ah.\n\nRaadinta "dukaan ... agtayda" waxay inta badan keentaa macaamiil dhab ah oo isla maalintaas soo booqda.',
        resources: [{ name: 'SEO audit checklist', url: '/resources/seo-checklist.txt', size: '10 KB' }],
      },
    ],
    quizzes: [
      {
        title: 'Imtixaanka SEO',
        description: 'Crawl, on-page, nuxur iyo cabbiraad.',
        passingScore: 70,
        afterLesson: 3,
        questions: [
          {
            prompt: 'Saddexda tallaabo ee Google waa?',
            explanation: 'Crawl (booqasho), Index (kaydin), Rank (kala doorasho).',
            answers: [
              { text: 'Crawl, Index, Rank', correct: true },
              { text: 'Search, Click, Buy' },
              { text: 'Load, Cache, Serve' },
              { text: 'Read, Write, Delete' },
            ],
          },
          {
            prompt: 'Immisa xaraf ayaa ugu habboon `<title>`?',
            explanation: '50–60 xaraf ayaa si buuxda uga muuqda natiijooyinka Google.',
            answers: [
              { text: '50–60', correct: true },
              { text: '10–15' },
              { text: '120–150' },
              { text: 'Xad ma leh' },
            ],
          },
          {
            prompt: 'Bogaggee ayaa ugu fudud in kor loo qaado?',
            explanation: 'Bogagga durba meelaha 8–20 jooga ayaa u dhow bogga koowaad.',
            answers: [
              { text: 'Kuwa meelaha 8–20 jooga', correct: true },
              { text: 'Bogag cusub oo aan la index-gareyn' },
              { text: 'Bogagga meesha 90 jooga' },
              { text: 'Bogagga la xiray' },
            ],
          },
          {
            prompt: 'Maxay structured data (JSON-LD) sameysaa?',
            explanation: 'Waxay si cad ugu sheegtaa Google waxa bogga yahay, taasoo kordhisa natiijo hodan ah.',
            answers: [
              { text: 'Waxay Google u sharaxdaa nuxurka bogga', correct: true },
              { text: 'Waxay kordhisaa xawaaraha bogga' },
              { text: 'Waxay beddeshaa midabada' },
              { text: 'Waxay xannibtaa bots-ka' },
            ],
          },
        ],
      },
    ],
  },
];

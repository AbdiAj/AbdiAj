/**
 * End-to-end smoke test for Baro Academy.
 * Drives a real browser through registration, enrollment, lesson progress,
 * quizzes, certificates, the admin dashboard, checkout and responsive layouts.
 *
 * Usage: node scripts/e2e.mjs [baseUrl]
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] ?? 'http://localhost:3000';
const EXECUTABLE = process.env.CHROMIUM_PATH || undefined;

let passed = 0;
let failed = 0;
const failures = [];

function ok(name, extra) {
  passed += 1;
  console.log(`  PASS  ${name}${extra ? ` -- ${extra}` : ''}`);
}

function fail(name, detail) {
  failed += 1;
  failures.push(`${name}: ${detail}`);
  console.log(`  FAIL  ${name} -- ${detail}`);
}

async function check(name, fn) {
  try {
    const extra = await fn();
    ok(name, typeof extra === 'string' ? extra : '');
  } catch (error) {
    fail(name, String(error.message ?? error).split('\n')[0]);
  }
}

function group(title) {
  console.log(`\n== ${title} ==`);
}

async function main() {
  const browser = await chromium.launch({
    ...(EXECUTABLE ? { executablePath: EXECUTABLE } : {}),
    args: ['--no-sandbox'],
  });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(String(error)));
  const failedRequests = [];
  page.on('requestfailed', (request) => {
    failedRequests.push(`${request.failure()?.errorText ?? 'failed'} ${request.url()}`);
  });

  const stamp = Date.now();
  const student = {
    name: 'Test Ardayga',
    email: `test.student.${stamp}@example.com`,
    password: 'Baro@2025test',
  };

  group('Public navigation');
  for (const path of [
    '/',
    '/courses',
    '/courses?category=web-development',
    '/courses?price=free&level=beginner',
    '/courses/web-development-fundamentals',
    '/instructors',
    '/instructors/cabdiraxmaan-xasan',
    '/pricing',
    '/about',
    '/contact',
    '/login',
    '/register',
    '/forgot-password',
    '/sitemap.xml',
    '/robots.txt',
  ]) {
    await check(`GET ${path}`, async () => {
      const response = await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
      if (!response || response.status() >= 400) {
        throw new Error(`status ${response ? response.status() : 'none'}`);
      }
      return String(response.status());
    });
  }

  await check('Home renders hero heading', async () => {
    await page.goto(`${BASE}/`);
    const heading = await page.locator('h1').first().textContent();
    if (!heading || heading.trim().length === 0) throw new Error('empty h1');
    return heading.trim().slice(0, 40);
  });

  await check('Course catalogue lists courses', async () => {
    await page.goto(`${BASE}/courses`);
    const count = await page.locator('article').count();
    if (count < 5) throw new Error(`only ${count} course cards`);
    return `${count} cards`;
  });

  await check('Search filters the catalogue', async () => {
    await page.goto(`${BASE}/courses`);
    await page.fill('#course-search', 'design');
    await page.click('form[role="search"] button[type="submit"]');
    await page.waitForURL(/q=design/);
    const count = await page.locator('article').count();
    if (count === 0) throw new Error('no results for "design"');
    return `${count} results`;
  });

  await check('New course tracks are published', async () => {
    const slugs = [
      'html-css-complete',
      'javascript-from-zero',
      'backend-development-node',
      'programming-fundamentals',
      'ui-ux-design-essentials',
      'seo-fundamentals',
    ];
    const missing = [];
    for (const slug of slugs) {
      const response = await page.request.get(`${BASE}/courses/${slug}`);
      if (response.status() !== 200) missing.push(`${slug} -> ${response.status()}`);
    }
    if (missing.length > 0) throw new Error(missing.join(', '));
    return `${slugs.length} new courses reachable`;
  });

  await check('Statistics are labelled as demo data', async () => {
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    const body = await page.locator('body').textContent();
    if (!/Demo catalogue|Liis tijaabo|كتالوج تجريبي/i.test(body ?? '')) {
      throw new Error('home statistics are not marked as demo data');
    }
    return 'demo data disclosed';
  });

  await check('Language switcher changes the interface', async () => {
    await page.goto(`${BASE}/`);
    await page.locator('button[aria-haspopup="menu"]').first().click();
    await page.locator('[role="menuitem"]', { hasText: 'English' }).click();
    await page.waitForTimeout(1500);
    await page.goto(`${BASE}/courses`);
    const heading = await page.locator('h1').first().textContent();
    if (!/courses/i.test(heading ?? '')) throw new Error(`heading is "${heading}"`);
    return heading.trim();
  });

  group('Authentication');

  await check('Register a new student', async () => {
    await page.goto(`${BASE}/register`);
    await page.fill('#name', student.name);
    await page.fill('#email', student.email);
    await page.fill('#password', student.password);
    await page.fill('#confirmPassword', student.password);
    await Promise.all([
      page.waitForURL('**/dashboard', { timeout: 20000 }),
      page.click('button[type="submit"]'),
    ]);
    return page.url().replace(BASE, '');
  });

  await check('Dashboard greets the new student', async () => {
    const heading = await page.locator('h1').first().textContent();
    if (!heading?.includes('Test')) throw new Error(`heading "${heading}"`);
    return heading.trim();
  });

  await check('Log out and log back in', async () => {
    await page.locator('header button[aria-haspopup="menu"]').last().click();
    await page.locator('header form button[type="submit"]').first().click();
    await page.waitForURL(/loggedOut=1/, { timeout: 20000 });
    await page.goto(`${BASE}/login`);
    await page.fill('#email', student.email);
    await page.fill('#password', student.password);
    await Promise.all([
      page.waitForURL('**/dashboard', { timeout: 20000 }),
      page.click('button[type="submit"]'),
    ]);
    return 'session restored';
  });

  await check('Wrong password is rejected', async () => {
    const fresh = await browser.newContext();
    const p2 = await fresh.newPage();
    await p2.goto(`${BASE}/login`);
    await p2.fill('#email', student.email);
    await p2.fill('#password', 'definitely-wrong');
    await p2.click('button[type="submit"]');
    await p2.waitForSelector('p[role="alert"]', { timeout: 15000 });
    const text = await p2.locator('p[role="alert"]').first().textContent();
    await fresh.close();
    if (!text) throw new Error('no error shown');
    return text.trim().slice(0, 40);
  });

  await check('Password reset issues a working link', async () => {
    const fresh = await browser.newContext();
    const p2 = await fresh.newPage();
    await p2.goto(`${BASE}/forgot-password`);
    await p2.fill('#email', student.email);
    await p2.click('button[type="submit"]');
    await p2.waitForSelector('a[href*="/reset-password?token="]', { timeout: 15000 });
    const href = await p2.locator('a[href*="/reset-password?token="]').getAttribute('href');
    await p2.goto(`${BASE}${href}`);
    await p2.fill('#password', student.password);
    await p2.fill('#confirmPassword', student.password);
    await p2.click('button[type="submit"]');
    await p2.waitForSelector('[role="status"]', { timeout: 15000 });
    await fresh.close();
    return 'reset completed';
  });

  group('Enrollment and learning');

  await check('Enroll in a free course', async () => {
    await page.goto(`${BASE}/courses/web-development-fundamentals`);
    await Promise.all([
      page.waitForURL(/\/learn\/web-development-fundamentals\/.+/, { timeout: 25000 }),
      page.locator('button:has-text("Enroll"), button:has-text("Isdiiwaangeli")').first().click(),
    ]);
    await page.waitForSelector('[role="progressbar"]', { timeout: 20000 });
    return page.url().replace(BASE, '');
  });

  await check('Lesson player shows content and sidebar', async () => {
    await page.waitForLoadState('networkidle');
    const sections = await page.locator('aside button[aria-expanded]').count();
    const sidebarLinks = await page.locator('aside a[href*="/learn/"]').count();
    const heading = await page.locator('main h1').first().textContent();
    if (sections < 2) throw new Error(`sidebar has ${sections} sections`);
    if (sidebarLinks < 1) throw new Error('sidebar has no lesson links');
    if (!heading) throw new Error('no lesson heading');
    return `${sections} sections, ${sidebarLinks} visible lessons`;
  });

  await check('Mark a lesson complete updates progress', async () => {
    const before = await page.locator('[role="progressbar"]').first().getAttribute('aria-valuenow');
    await page.locator('button:has-text("Mark as completed"), button:has-text("Calaamadi inuu dhammaaday")').first().click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(800);
    const after = await page.locator('[role="progressbar"]').first().getAttribute('aria-valuenow');
    if (Number(after) <= Number(before)) throw new Error(`progress ${before} -> ${after}`);
    return `${before}% -> ${after}%`;
  });

  await check('Save a lesson note', async () => {
    await page.locator('textarea[name="body"]').fill('Test note from the e2e run.');
    await page.locator('form:has(textarea[name="body"]) button[type="submit"]').click();
    await page.waitForSelector('form:has(textarea[name="body"]) [role="status"]', { timeout: 15000 });
    await page.reload();
    const value = await page.locator('textarea[name="body"]').inputValue();
    if (!value.includes('e2e run')) throw new Error('note not persisted');
    return 'note persisted';
  });

  await check('Next lesson navigation works', async () => {
    const before = page.url();
    await page.locator('a:has-text("Next lesson"), a:has-text("Cashar xiga")').first().click();
    await page.waitForFunction(
      (previous) => window.location.href !== previous,
      before,
      { timeout: 20000 },
    );
    await page.waitForLoadState('networkidle');
    return page.url().split('/').pop();
  });

  await check('Downloadable resource is reachable', async () => {
    const response = await page.request.get(`${BASE}/resources/web-dev-roadmap.txt`);
    if (!response.ok()) throw new Error(`status ${response.status()}`);
    return String(response.status());
  });

  group('Quizzes');

  let quizHrefForNav = '';

  await check('Quiz submission is graded with feedback', async () => {
    // Quizzes are attached to specific lessons; walk the course page curriculum to find one.
    await page.goto(`${BASE}/courses/web-development-fundamentals`, { waitUntil: 'networkidle' });
    const sectionToggles = await page.locator('#curriculum button[aria-expanded]').all();
    for (const toggle of sectionToggles) {
      if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click();
    }
    const lessonHrefs = await page.$$eval('a[href^="/learn/web-development-fundamentals/"]', (links) =>
      Array.from(new Set(links.map((link) => link.getAttribute('href')))).filter(Boolean),
    );
    if (lessonHrefs.length === 0) throw new Error('no lesson links on the course page');

    let quizHref = null;
    for (const href of lessonHrefs) {
      await page.goto(`${BASE}${href}`, { waitUntil: 'networkidle' });
      const link = page.locator('a[href^="/quiz/"]');
      if ((await link.count()) > 0) {
        quizHref = await link.first().getAttribute('href');
        break;
      }
    }
    if (!quizHref) throw new Error('no quiz link found in any lesson');
    quizHrefForNav = quizHref;

    await page.goto(`${BASE}${quizHref}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('fieldset', { timeout: 20000 });

    // The quiz is a stepper: one question per screen, then a review step.
    const steps = await page.locator('button[aria-label^="Go to question"], button[aria-label^="U gudub"]').count();
    if (steps === 0) throw new Error('question navigator missing');

    for (let index = 0; index < steps; index += 1) {
      await page.locator('fieldset input[type="radio"]').first().check();
      await page.locator('button:has-text("Next"), button:has-text("Xiga"), button:has-text("Review and submit"), button:has-text("Dib u eeg oo gudbi")').first().click();
      await page.waitForTimeout(150);
    }

    await page.waitForSelector('button[type="submit"]:not([disabled])', { timeout: 10000 });
    await Promise.all([
      page.waitForURL(/\/quiz\/.+\/result\//, { timeout: 25000 }),
      page.locator('form button[type="submit"]').click(),
    ]);
    const feedback = await page.locator('article').count();
    if (feedback === 0) throw new Error('no per-question feedback');
    return `${steps} questions stepped, ${feedback} reviewed`;
  });

  await check('Retake link returns to the quiz', async () => {
    await Promise.all([
      page.waitForURL(/\/quiz\/[^/]+$/, { timeout: 20000 }),
      page.locator('a:has-text("Retake"), a:has-text("Dib u qaado")').first().click(),
    ]);
    await page.waitForSelector('fieldset', { timeout: 20000 });
    return 'retake works';
  });

  await check('Quiz stepper supports going back', async () => {
    await page.goto(`${BASE}${quizHrefForNav}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('fieldset', { timeout: 20000 });
    const first = await page.locator('fieldset p').first().textContent();
    await page.locator('fieldset input[type="radio"]').first().check();
    await page.locator('button:has-text("Next"), button:has-text("Xiga")').first().click();
    await page.waitForTimeout(250);
    const second = await page.locator('fieldset p').first().textContent();
    if (first === second) throw new Error('Next did not advance the question');
    await page.locator('button:has-text("Previous"), button:has-text("Hore")').first().click();
    await page.waitForTimeout(250);
    const back = await page.locator('fieldset p').first().textContent();
    if (back !== first) throw new Error('Previous did not return to question 1');
    return 'next and previous both work';
  });

  group('Video player');

  await check('Sample lesson video loads and plays', async () => {
    await page.goto(`${BASE}/learn/web-development-fundamentals/1-soo-dhawoow-sida-koorsadu-u-shaqeyso`, {
      waitUntil: 'networkidle',
    });
    const video = page.locator('video');
    if ((await video.count()) === 0) throw new Error('no video element on the preview lesson');

    const state = await video.first().evaluate(async (element) => {
      const media = element;
      if (media.readyState < 1) {
        await new Promise((resolve) => {
          media.addEventListener('loadedmetadata', resolve, { once: true });
          setTimeout(resolve, 8000);
        });
      }
      media.muted = true;
      await media.play().catch(() => {});
      await new Promise((resolve) => setTimeout(resolve, 900));
      return {
        duration: media.duration,
        width: media.videoWidth,
        played: media.currentTime > 0,
        error: media.error ? media.error.code : null,
      };
    });

    if (state.error) throw new Error(`media error code ${state.error}`);
    if (!(state.duration > 1)) throw new Error(`bad duration ${state.duration}`);
    if (!state.played) throw new Error('video did not advance');
    return `${state.width}px wide, ${state.duration.toFixed(1)}s, playing`;
  });

  await check('Player controls are present and labelled', async () => {
    const labels = await page.locator('[role="region"] button[aria-label]').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('aria-label')),
    );
    const sliders = await page.locator('[role="region"] input[type="range"]').count();
    if (labels.length < 3) throw new Error(`only ${labels.length} labelled controls`);
    if (sliders < 2) throw new Error('seek and volume sliders missing');
    return `${labels.length} controls, ${sliders} sliders`;
  });

  await check('Lessons without video show the reading view, not a broken player', async () => {
    await page.goto(`${BASE}/learn/web-development-fundamentals/4-html-qaab-dhismeedka-bogga`, {
      waitUntil: 'networkidle',
    });
    const videos = await page.locator('video').count();
    const body = await page.locator('#main').textContent();
    if (videos > 0) throw new Error('a video element was rendered without a source');
    if (!body || body.length < 200) throw new Error('written lesson body missing');
    return 'reading view rendered';
  });

  group('Course completion and certificate');

  await check('Complete every lesson in a short course', async () => {
    await page.goto(`${BASE}/courses/english-for-work`, { waitUntil: 'networkidle' });
    const enroll = page.locator('button:has-text("Enroll"), button:has-text("Isdiiwaangeli")');
    if ((await enroll.count()) > 0) {
      await Promise.all([
        page.waitForURL(/\/learn\/english-for-work\/.+/, { timeout: 25000 }),
        enroll.first().click(),
      ]);
    } else {
      await page.goto(`${BASE}/learn/english-for-work`, { waitUntil: 'networkidle' });
    }
    await page.waitForSelector('[role="progressbar"]', { timeout: 20000 });

    for (let guard = 0; guard < 30; guard += 1) {
      await page.waitForLoadState('networkidle');
      const markButton = page.locator(
        'button:has-text("Mark as completed"), button:has-text("Calaamadi inuu dhammaaday")',
      );
      if ((await markButton.count()) > 0) {
        await markButton.first().click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(300);
      }
      const nextLink = page.locator('a:has-text("Next lesson"), a:has-text("Cashar xiga")');
      if ((await nextLink.count()) === 0) break;
      const before = page.url();
      await nextLink.first().click();
      await page
        .waitForFunction((previous) => window.location.href !== previous, before, { timeout: 20000 })
        .catch(() => null);
    }
    await page.waitForLoadState('networkidle');

    const progress = await page.locator('[role="progressbar"]').first().getAttribute('aria-valuenow');
    if (Number(progress) < 100) throw new Error(`progress stuck at ${progress}%`);
    return '100% complete';
  });

  await check('Claim the certificate', async () => {
    const claim = page
      .locator('button:has-text("certificate"), button:has-text("shahaado"), button:has-text("Shahaado")')
      .first();
    if ((await claim.count()) === 0) throw new Error('claim button missing');
    await Promise.all([page.waitForURL(/\/certificates\//, { timeout: 25000 }), claim.click()]);
    const body = await page.locator('body').textContent();
    if (!body?.includes('BARO-')) throw new Error('certificate id missing');
    return page.url().split('/').pop();
  });

  await check('Certificate is publicly verifiable', async () => {
    const url = page.url();
    const anon = await browser.newContext();
    const p2 = await anon.newPage();
    const response = await p2.goto(url);
    const text = await p2.locator('body').textContent();
    await anon.close();
    if (!response?.ok()) throw new Error(`status ${response?.status()}`);
    if (!text?.includes('Test Ardayga')) throw new Error('student name missing');
    return 'verified anonymously';
  });

  group('Student dashboard');

  for (const path of [
    '/dashboard',
    '/dashboard/courses',
    '/dashboard/certificates',
    '/dashboard/quizzes',
    '/dashboard/saved',
    '/dashboard/profile',
  ]) {
    await check(`GET ${path}`, async () => {
      const response = await page.goto(`${BASE}${path}`);
      if (!response?.ok()) throw new Error(`status ${response?.status()}`);
      return String(response.status());
    });
  }

  await check('Dashboard shows enrolled courses', async () => {
    await page.goto(`${BASE}/dashboard/courses`);
    const count = await page.locator('article').count();
    if (count < 2) throw new Error(`${count} enrolled courses`);
    return `${count} courses`;
  });

  await check('Certificates page lists the new certificate', async () => {
    await page.goto(`${BASE}/dashboard/certificates`);
    const count = await page.locator('li a[href^="/certificates/"]').count();
    if (count < 1) throw new Error('no certificates listed');
    return `${count} certificate(s)`;
  });

  await check('Quiz results are listed', async () => {
    await page.goto(`${BASE}/dashboard/quizzes`);
    const rows = await page.locator('tbody tr').count();
    if (rows < 1) throw new Error('no attempts listed');
    return `${rows} attempt(s)`;
  });

  await check('Save a course and see it in Saved', async () => {
    await page.goto(`${BASE}/courses/python-programming`);
    await page.locator('button:has-text("Save course"), button:has-text("Kaydi koorsada")').first().click();
    await page.waitForLoadState('networkidle');
    await page.goto(`${BASE}/dashboard/saved`);
    const count = await page.locator('article').count();
    if (count < 1) throw new Error('saved course not listed');
    return `${count} saved`;
  });

  await check('Update the profile', async () => {
    await page.goto(`${BASE}/dashboard/profile`);
    await page.fill('#profile-name', 'Test Ardayga Updated');
    await page.fill('#profile-phone', '+252611111111');
    await page.locator('form:has(#profile-name) button[type="submit"]').click();
    await page.waitForSelector('form:has(#profile-name) [role="status"]', { timeout: 15000 });
    await page.reload();
    const value = await page.locator('#profile-name').inputValue();
    if (value !== 'Test Ardayga Updated') throw new Error('name not saved');
    return 'profile saved';
  });

  group('Payments');

  await check('Paid course goes to checkout', async () => {
    await page.goto(`${BASE}/courses/react-nextjs-professional`);
    await Promise.all([
      page.waitForURL(/\/checkout\//, { timeout: 25000 }),
      page
        .locator('button:has-text("Enroll"), button:has-text("Isdiiwaangeli"), button:has-text("Buy")')
        .first()
        .click(),
    ]);
    return page.url().replace(BASE, '');
  });

  await check('Checkout is labelled as sandbox and takes no real payment', async () => {
    const body = await page.locator('body').textContent();
    if (!/Sandbox|tijaabo|تجريبي/i.test(body ?? '')) throw new Error('no sandbox label on checkout');
    if (!/no real payment|Lacag dhab ah lagama|لا يتم تحصيل/i.test(body ?? '')) {
      throw new Error('checkout does not state that no money is taken');
    }
    return 'sandbox disclosed';
  });

  await check('Failed payment shows the failure page', async () => {
    await page.locator('input[value="fail"]').check();
    await Promise.all([
      page.waitForURL(/\/checkout\/status\?ref=/, { timeout: 25000 }),
      page.locator('form button[type="submit"]:has-text("Pay")').click(),
    ]);
    const text = await page.locator('body').textContent();
    if (!/FAILED/.test(text ?? '')) throw new Error('payment was not recorded as failed');
    return 'failure page shows FAILED';
  });

  await check('Successful payment enrolls the student', async () => {
    await page.goto(`${BASE}/checkout/react-nextjs-professional`, { waitUntil: 'networkidle' });
    await page.locator('input[value="success"]').check();
    await Promise.all([
      page.waitForURL(/\/checkout\/status\?ref=/, { timeout: 25000 }),
      page.locator('form button[type="submit"]:has-text("Pay")').click(),
    ]);
    const text = await page.locator('body').textContent();
    if (!/PAID/.test(text ?? '')) throw new Error('payment was not recorded as paid');
    if (!/BARO-/.test(text ?? '')) throw new Error('no receipt reference shown');
    await page.goto(`${BASE}/learn/react-nextjs-professional`, { waitUntil: 'networkidle' });
    if (!page.url().includes('/learn/react-nextjs-professional')) {
      throw new Error('not enrolled after payment');
    }
    return 'paid, receipt issued and enrolled';
  });

  group('Admin dashboard');

  const adminContext = await browser.newContext();
  const admin = await adminContext.newPage();

  await check('Admin can log in', async () => {
    await admin.goto(`${BASE}/login`);
    await admin.fill('#email', 'admin@baroacademy.so');
    await admin.fill('#password', 'Baro@2025');
    await Promise.all([
      admin.waitForURL('**/admin', { timeout: 25000 }),
      admin.click('button[type="submit"]'),
    ]);
    return admin.url().replace(BASE, '');
  });

  await check('Student cannot reach the admin area', async () => {
    await page.goto(`${BASE}/admin`, { waitUntil: 'networkidle' });
    if (page.url().includes('/admin')) throw new Error('student reached /admin');
    return `redirected to ${page.url().replace(BASE, '')}`;
  });

  for (const path of [
    '/admin',
    '/admin/courses',
    '/admin/students',
    '/admin/instructors',
    '/admin/enrollments',
    '/admin/reviews',
    '/admin/certificates',
    '/admin/payments',
    '/admin/messages',
  ]) {
    await check(`GET ${path}`, async () => {
      const response = await admin.goto(`${BASE}${path}`);
      if (!response?.ok()) throw new Error(`status ${response?.status()}`);
      return String(response.status());
    });
  }

  const createdSlug = `e2e-test-course-${stamp}`;
  let createdCourseId = '';
  await check('Admin creates a course', async () => {
    await admin.goto(`${BASE}/admin/courses/new`);
    await admin.fill('#title', `E2E Test Course ${stamp}`);
    await admin.fill('#slug', createdSlug);
    await admin.fill('#subtitle', 'Created by the automated end-to-end test.');
    await admin.fill('#description', 'This course was created by scripts/e2e.mjs to verify admin CRUD.');
    await admin.fill('#price', '0');
    await Promise.all([
      admin.waitForURL(/\/admin\/courses\/[a-z0-9]+\?saved=1/, { timeout: 25000 }),
      admin.locator('form button[type="submit"]:has-text("Save"), form button[type="submit"]:has-text("Kaydi")').first().click(),
    ]);
    createdCourseId = admin.url().split('/admin/courses/')[1].split('?')[0];
    return `${createdSlug} (${createdCourseId})`;
  });

  await check('Admin adds a lesson to the course', async () => {
    await admin.goto(`${BASE}/admin/courses/${createdCourseId}/lessons/new`, {
      waitUntil: 'networkidle',
    });
    await admin.fill('#title', 'E2E lesson one');
    await admin.fill('#content', 'Lesson content created by the end-to-end test.');
    await admin.fill('#durationMin', '7');
    await Promise.all([
      admin.waitForURL(/\/admin\/courses\/[a-z0-9]+\?saved=1/, { timeout: 25000 }),
      admin
        .locator('form button[type="submit"]:has-text("Save"), form button[type="submit"]:has-text("Kaydi")')
        .first()
        .click(),
    ]);
    const body = await admin.locator('body').textContent();
    if (!body?.includes('E2E lesson one')) throw new Error('lesson not listed after creation');
    return 'lesson created';
  });

  await check('New course is visible in the public catalogue', async () => {
    const response = await page.goto(`${BASE}/courses/${createdSlug}`);
    if (!response?.ok()) throw new Error(`status ${response?.status()}`);
    return 'published';
  });

  await check('Admin deletes the course', async () => {
    await admin.goto(`${BASE}/admin/courses`, { waitUntil: 'networkidle' });
    const row = admin.locator(`tr:has-text("${createdSlug}")`);
    if ((await row.count()) === 0) throw new Error('course row not found');
    admin.on('dialog', (dialog) => dialog.accept());
    await Promise.all([
      admin.waitForURL(/\/admin\/courses\?deleted=1/, { timeout: 25000 }),
      row.locator('form button[type="submit"]').first().click(),
    ]);
    const response = await page.goto(`${BASE}/courses/${createdSlug}`);
    if (response?.status() !== 404) throw new Error(`course still reachable (${response?.status()})`);
    return 'deleted';
  });

  group('Responsive layouts');

  for (const size of [
    { name: 'mobile 375px', width: 375, height: 780 },
    { name: 'tablet 768px', width: 768, height: 1024 },
    { name: 'desktop 1440px', width: 1440, height: 900 },
  ]) {
    await check(`No horizontal overflow at ${size.name}`, async () => {
      const p2 = await context.newPage();
      await p2.setViewportSize({ width: size.width, height: size.height });
      const offenders = [];
      for (const path of [
        '/',
        '/courses',
        '/courses/web-development-fundamentals',
        '/pricing',
        '/dashboard',
        '/learn/web-development-fundamentals',
      ]) {
        await p2.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
        const overflow = await p2.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        if (overflow > 2) offenders.push(`${path} (+${overflow}px)`);
      }
      await p2.close();
      if (offenders.length > 0) throw new Error(offenders.join(', '));
      return 'no overflow';
    });
  }

  group('Link integrity');

  await check('Every internal link resolves', async () => {
    const visited = new Set();
    const broken = [];
    const pages = [
      '/',
      '/courses',
      '/courses/web-development-fundamentals',
      '/instructors',
      '/pricing',
      '/about',
      '/contact',
      '/dashboard',
    ];

    for (const path of pages) {
      await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
      const hrefs = await page.$$eval('a[href^="/"]', (links) =>
        links.map((link) => link.getAttribute('href')).filter(Boolean),
      );
      for (const href of hrefs) {
        const clean = href.split('#')[0];
        if (!clean || visited.has(clean)) continue;
        visited.add(clean);
        const response = await page.request.get(`${BASE}${clean}`);
        if (response.status() >= 400) broken.push(`${clean} -> ${response.status()}`);
      }
    }
    if (broken.length > 0) throw new Error(broken.join(', '));
    return `${visited.size} links checked`;
  });

  await check('Unknown course, instructor and certificate return 404', async () => {
    const cases = [
      '/courses/definitely-not-a-course-xyz',
      '/instructors/nobody-here',
      '/certificates/BARO-DOES-NOT-EXIST',
    ];
    const wrong = [];
    for (const path of cases) {
      const response = await page.request.get(`${BASE}${path}`);
      if (response.status() !== 404) wrong.push(`${path} -> ${response.status()}`);
    }
    if (wrong.length > 0) throw new Error(`soft 404: ${wrong.join(', ')}`);
    return 'all return 404';
  });

  await check('404 page renders for unknown routes', async () => {
    const response = await page.goto(`${BASE}/this-page-does-not-exist`);
    if (response?.status() !== 404) throw new Error(`status ${response?.status()}`);
    const text = await page.locator('body').textContent();
    if (!text || text.length < 40) throw new Error('404 body too short');
    return '404 rendered';
  });

  await check('No console errors during the run', async () => {
    // Next.js aborts in-flight route prefetches when the user navigates away; the browser
    // reports those as failed resource loads even though nothing is broken.
    const abortedPrefetch = failedRequests.filter((entry) =>
      /net::ERR_(CONNECTION_RESET|ABORTED)/.test(entry),
    );
    const real = consoleErrors.filter(
      (message) =>
        !/favicon|Download the React DevTools|Warning:/i.test(message) &&
        !(/Failed to load resource/.test(message) && abortedPrefetch.length > 0),
    );
    if (real.length > 0) throw new Error(real.slice(0, 3).join(' | '));
    return abortedPrefetch.length > 0
      ? `clean (${abortedPrefetch.length} aborted prefetches ignored)`
      : 'clean console';
  });

  await check('No failed requests other than aborted prefetches', async () => {
    const serious = failedRequests.filter(
      (entry) => !/net::ERR_(CONNECTION_RESET|ABORTED)/.test(entry),
    );
    if (serious.length > 0) throw new Error(serious.slice(0, 3).join(' | '));
    return `${failedRequests.length} aborted, 0 serious`;
  });

  await adminContext.close();
  await browser.close();

  console.log(`\nResult: ${passed} passed, ${failed} failed`);
  if (failures.length > 0) {
    console.log('\nFailures:');
    for (const failure of failures) console.log(`  - ${failure}`);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

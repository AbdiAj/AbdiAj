/**
 * Generates the platform's static artwork (course covers, OG image, favicon) as SVG.
 * Everything is self-hosted so the site never depends on a third-party image CDN.
 * Run with: node scripts/generate-assets.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const covers = [
  { slug: 'web-development-fundamentals', label: 'Web Development', from: '#1f47e0', to: '#3fa9f5', glyph: 'code' },
  { slug: 'react-nextjs-professional', label: 'React & Next.js', from: '#0f172a', to: '#2563eb', glyph: 'code' },
  { slug: 'graphic-design-mastery', label: 'Graphic Design', from: '#7c3aed', to: '#ec4899', glyph: 'design' },
  { slug: 'digital-marketing-somalia', label: 'Digital Marketing', from: '#ea580c', to: '#facc15', glyph: 'chart' },
  { slug: 'english-for-work', label: 'English Language', from: '#059669', to: '#34d399', glyph: 'chat' },
  { slug: 'computer-skills-basics', label: 'Computer Skills', from: '#0369a1', to: '#38bdf8', glyph: 'device' },
  { slug: 'business-startup-somalia', label: 'Business', from: '#b45309', to: '#f59e0b', glyph: 'chart' },
  { slug: 'python-programming', label: 'Programming', from: '#1e293b', to: '#0ea5e9', glyph: 'code' },
  { slug: 'social-media-content', label: 'Content Creation', from: '#be123c', to: '#fb7185', glyph: 'design' },
  { slug: 'excel-for-business', label: 'Data & Excel', from: '#166534', to: '#4ade80', glyph: 'chart' },
  { slug: 'html-css-complete', label: 'HTML & CSS', from: '#c2410c', to: '#fb923c', glyph: 'code' },
  { slug: 'javascript-from-zero', label: 'JavaScript', from: '#a16207', to: '#facc15', glyph: 'code' },
  { slug: 'backend-development-node', label: 'Backend Development', from: '#065f46', to: '#10b981', glyph: 'device' },
  { slug: 'programming-fundamentals', label: 'Programming Basics', from: '#3730a3', to: '#818cf8', glyph: 'code' },
  { slug: 'ui-ux-design-essentials', label: 'UI/UX Design', from: '#9d174d', to: '#f472b6', glyph: 'design' },
  { slug: 'seo-fundamentals', label: 'SEO', from: '#155e75', to: '#22d3ee', glyph: 'chart' },
  { slug: 'lesson-poster', label: 'Baro Academy', from: '#1f47e0', to: '#0f172a', glyph: 'play' },
];

const glyphs = {
  code: '<path d="M232 250l-46 46 46 46M312 250l46 46-46 46M290 236l-36 120" stroke="rgba(255,255,255,.55)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  design:
    '<circle cx="252" cy="286" r="44" fill="rgba(255,255,255,.22)"/><rect x="286" y="286" width="80" height="80" rx="14" fill="rgba(255,255,255,.3)"/>',
  chart:
    '<rect x="226" y="300" width="26" height="66" rx="8" fill="rgba(255,255,255,.35)"/><rect x="268" y="266" width="26" height="100" rx="8" fill="rgba(255,255,255,.5)"/><rect x="310" y="238" width="26" height="128" rx="8" fill="rgba(255,255,255,.7)"/>',
  chat: '<rect x="224" y="248" width="120" height="80" rx="18" fill="rgba(255,255,255,.3)"/><path d="M252 328l-6 30 34-30z" fill="rgba(255,255,255,.3)"/>',
  device:
    '<rect x="222" y="248" width="126" height="86" rx="12" fill="rgba(255,255,255,.28)"/><rect x="262" y="342" width="46" height="10" rx="5" fill="rgba(255,255,255,.28)"/>',
  play: '<circle cx="285" cy="300" r="52" fill="rgba(255,255,255,.25)"/><path d="M272 276l44 24-44 24z" fill="#fff"/>',
};

/** SVG is XML: text nodes and attributes must escape these characters. */
function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cover({ label, from, to, glyph }) {
  const safeLabel = escapeXml(label);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 570 380" width="570" height="380" role="img" aria-label="${safeLabel}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
    <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.6" fill="rgba(255,255,255,.16)"/>
    </pattern>
  </defs>
  <rect width="570" height="380" fill="url(#g)"/>
  <rect width="570" height="380" fill="url(#dots)"/>
  <circle cx="500" cy="60" r="120" fill="rgba(255,255,255,.08)"/>
  <circle cx="60" cy="340" r="90" fill="rgba(0,0,0,.10)"/>
  ${glyphs[glyph]}
  <text x="40" y="70" font-family="Sora, Inter, system-ui, sans-serif" font-size="20" font-weight="700" fill="rgba(255,255,255,.92)">Baro Academy</text>
  <text x="40" y="345" font-family="Sora, Inter, system-ui, sans-serif" font-size="30" font-weight="800" fill="#ffffff">${safeLabel}</text>
</svg>
`;
}

const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#1f47e0"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="1080" cy="90" r="200" fill="rgba(255,255,255,.06)"/>
  <circle cx="120" cy="560" r="160" fill="rgba(255,125,10,.18)"/>
  <rect x="80" y="120" width="64" height="64" rx="18" fill="#3366f5"/>
  <text x="100" y="166" font-family="Sora, sans-serif" font-size="34" font-weight="800" fill="#fff">B</text>
  <text x="164" y="166" font-family="Sora, sans-serif" font-size="34" font-weight="700" fill="#fff">Baro Academy</text>
  <text x="80" y="300" font-family="Sora, sans-serif" font-size="72" font-weight="800" fill="#fff">Learn Today.</text>
  <text x="80" y="386" font-family="Sora, sans-serif" font-size="72" font-weight="800" fill="#ff9b32">Build Your Future.</text>
  <text x="80" y="460" font-family="Inter, sans-serif" font-size="28" fill="rgba(255,255,255,.82)">Practical online courses in Somali, English and Arabic.</text>
  <text x="80" y="540" font-family="Inter, sans-serif" font-size="24" fill="rgba(255,255,255,.6)">Web Development · Design · Marketing · Business · English</text>
</svg>
`;

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="16" fill="#1f47e0"/>
  <text x="32" y="44" text-anchor="middle" font-family="Sora, sans-serif" font-size="38" font-weight="800" fill="#fff">B</text>
</svg>
`;


const hero = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 675" width="900" height="675" role="img" aria-label="Students learning online with Baro Academy">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#eef4ff"/><stop offset="1" stop-color="#dbe8ff"/>
    </linearGradient>
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1f47e0"/><stop offset="1" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="warm" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff9b32"/><stop offset="1" stop-color="#f06000"/>
    </linearGradient>
  </defs>

  <rect width="900" height="675" fill="url(#sky)"/>
  <circle cx="760" cy="120" r="150" fill="#ffffff" opacity=".55"/>
  <circle cx="120" cy="600" r="120" fill="#3366f5" opacity=".08"/>

  <!-- desk -->
  <rect x="90" y="500" width="720" height="18" rx="9" fill="#c9d6ef"/>
  <rect x="150" y="518" width="16" height="90" rx="8" fill="#c9d6ef"/>
  <rect x="734" y="518" width="16" height="90" rx="8" fill="#c9d6ef"/>

  <!-- laptop -->
  <rect x="270" y="235" width="360" height="235" rx="16" fill="url(#screen)"/>
  <rect x="290" y="255" width="320" height="195" rx="8" fill="#0b1226"/>
  <rect x="240" y="470" width="420" height="26" rx="13" fill="#b9c8e6"/>

  <!-- lesson UI on screen -->
  <rect x="308" y="274" width="130" height="10" rx="5" fill="#3366f5"/>
  <rect x="308" y="296" width="220" height="8" rx="4" fill="#33415c"/>
  <rect x="308" y="314" width="180" height="8" rx="4" fill="#33415c"/>
  <rect x="308" y="342" width="284" height="70" rx="10" fill="#16233f"/>
  <circle cx="345" cy="377" r="18" fill="#ffffff" opacity=".92"/>
  <path d="M339 368l16 9-16 9z" fill="#1f47e0"/>
  <rect x="376" y="366" width="150" height="8" rx="4" fill="#3d5680"/>
  <rect x="376" y="382" width="96" height="8" rx="4" fill="#2b3d5e"/>
  <rect x="308" y="424" width="284" height="6" rx="3" fill="#233150"/>
  <rect x="308" y="424" width="176" height="6" rx="3" fill="#ff9b32"/>

  <!-- progress card -->
  <g transform="translate(620,150)">
    <rect width="210" height="118" rx="18" fill="#ffffff" opacity=".97"/>
    <rect x="20" y="22" width="34" height="34" rx="10" fill="#e8f7ee"/>
    <path d="M30 39l6 6 12-13" stroke="#12a150" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="66" y="26" width="110" height="10" rx="5" fill="#111827"/>
    <rect x="66" y="44" width="76" height="8" rx="4" fill="#94a3b8"/>
    <rect x="20" y="76" width="170" height="8" rx="4" fill="#e2e8f0"/>
    <rect x="20" y="76" width="120" height="8" rx="4" fill="#1f47e0"/>
    <rect x="20" y="94" width="60" height="7" rx="3.5" fill="#cbd5e1"/>
  </g>

  <!-- certificate card -->
  <g transform="translate(70,190)">
    <rect width="180" height="130" rx="18" fill="#ffffff" opacity=".97"/>
    <circle cx="46" cy="46" r="22" fill="url(#warm)"/>
    <path d="M38 46l6 6 12-13" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="20" y="84" width="140" height="9" rx="4.5" fill="#111827"/>
    <rect x="20" y="102" width="96" height="8" rx="4" fill="#94a3b8"/>
    <path d="M46 68v14l-9-5-9 5V68" fill="#f06000" opacity=".7"/>
  </g>

  <!-- learner silhouettes -->
  <g fill="#1f47e0" opacity=".9">
    <circle cx="200" cy="430" r="34"/>
    <path d="M146 520a54 54 0 01108 0z"/>
  </g>
  <g fill="#0f172a" opacity=".85">
    <circle cx="700" cy="430" r="34"/>
    <path d="M646 520a54 54 0 01108 0z"/>
  </g>

  <!-- books -->
  <g transform="translate(690,470)">
    <rect width="86" height="12" rx="4" fill="#ff9b32"/>
    <rect y="-14" width="72" height="12" rx="4" fill="#3366f5"/>
    <rect y="-28" width="80" height="12" rx="4" fill="#12a150"/>
  </g>
</svg>
`;

mkdirSync(resolve(root, 'public/courses'), { recursive: true });
for (const item of covers) {
  writeFileSync(resolve(root, `public/courses/${item.slug}.svg`), cover(item), 'utf8');
}
writeFileSync(resolve(root, 'public/og-image.svg'), og, 'utf8');
writeFileSync(resolve(root, 'public/favicon.svg'), favicon, 'utf8');
writeFileSync(resolve(root, 'public/hero-learning.svg'), hero, 'utf8');

console.log(`Generated ${covers.length} covers + og-image.svg + favicon.svg + hero-learning.svg`);

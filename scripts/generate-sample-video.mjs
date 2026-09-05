/**
 * Generates the sample lesson clip used by the demo courses.
 *
 * The animation is drawn on a canvas and encoded by the browser's own MediaRecorder,
 * so the resulting file is original work produced by this repository — no third-party
 * or copyrighted footage is downloaded or bundled.
 *
 * Run with: node scripts/generate-sample-video.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = resolve(root, 'public/media/baro-academy-intro.webm');
const DURATION_MS = 14000;

const page = `<!doctype html><html><body style="margin:0;background:#0f172a">
<canvas id="c" width="1280" height="720"></canvas>
<script>
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

const slides = [
  { title: 'Baro Academy', sub: 'Learn Today. Build Your Future.', accent: '#ff9b32' },
  { title: 'Sample lesson clip', sub: 'This short clip demonstrates the lesson player.', accent: '#3366f5' },
  { title: 'Waxbarasho la taaban karo', sub: 'Casharro gaagaaban oo Af-Soomaali ah.', accent: '#34d399' },
  { title: 'Add your own videos', sub: 'Admin - Courses - Lesson - Video URL', accent: '#a78bfa' },
];

function ease(t) { return t < 0.5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2) / 2; }

function drawFrame(elapsed, total) {
  const progress = elapsed / total;
  const per = total / slides.length;
  const index = Math.min(slides.length - 1, Math.floor(elapsed / per));
  const local = (elapsed - index * per) / per;
  const slide = slides[index];

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(1, '#1b2f7a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // drifting blobs
  ctx.globalAlpha = 0.16;
  for (let i = 0; i < 3; i += 1) {
    const t = elapsed / 1000 + i * 2;
    ctx.beginPath();
    ctx.fillStyle = i === 1 ? slide.accent : '#3366f5';
    ctx.arc(W * (0.25 + 0.3 * i) + Math.sin(t) * 60, H * 0.5 + Math.cos(t * 0.8) * 70, 190 - i * 30, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // logo mark
  const fade = Math.min(1, local * 5) * Math.min(1, (1 - local) * 6 + 0.35);
  ctx.globalAlpha = Math.max(0, Math.min(1, fade));
  ctx.fillStyle = '#3366f5';
  ctx.beginPath();
  ctx.roundRect(90, 74, 78, 78, 22);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 46px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('B', 114, 116);
  ctx.font = '600 34px system-ui, sans-serif';
  ctx.fillText('Baro Academy', 190, 116);

  // slide text
  const rise = (1 - ease(Math.min(1, local * 3))) * 40;
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 74px system-ui, sans-serif';
  ctx.fillText(slide.title, 92, H * 0.48 + rise);
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = '400 34px system-ui, sans-serif';
  ctx.fillText(slide.sub, 92, H * 0.48 + 74 + rise);
  ctx.globalAlpha = 1;

  // progress bar
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(92, H - 92, W - 184, 8);
  ctx.fillStyle = slide.accent;
  ctx.fillRect(92, H - 92, (W - 184) * progress, 8);

  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '400 22px system-ui, sans-serif';
  ctx.fillText('Sample clip generated for this demo - no third-party footage', 92, H - 46);
}

window.record = (durationMs) => new Promise((resolveRecording) => {
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 550000 });
  const chunks = [];
  recorder.ondataavailable = (event) => { if (event.data.size > 0) chunks.push(event.data); };
  recorder.onstop = async () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const buffer = await blob.arrayBuffer();
    resolveRecording(Array.from(new Uint8Array(buffer)));
  };
  const start = performance.now();
  recorder.start();
  (function loop() {
    const elapsed = performance.now() - start;
    drawFrame(Math.min(elapsed, durationMs), durationMs);
    if (elapsed < durationMs) requestAnimationFrame(loop);
    else recorder.stop();
  })();
});
</script></body></html>`;

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
});
const context = await browser.newContext();
const tab = await context.newPage();
await tab.setContent(page);
const bytes = await tab.evaluate((ms) => window.record(ms), DURATION_MS);
await browser.close();

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, Buffer.from(bytes));
console.log(`Wrote ${outputPath} (${(bytes.length / 1024).toFixed(0)} KB)`);

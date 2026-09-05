import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const alt = 'Baro Academy — Learn Today. Build Your Future.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Rendered at request time so social platforms always get a real PNG. */
export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '72px',
          background: 'linear-gradient(135deg, #0f172a 0%, #1f47e0 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: '#3366f5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 38,
              fontWeight: 700,
            }}
          >
            B
          </div>
          <div style={{ fontSize: 34, fontWeight: 700 }}>Baro Academy</div>
        </div>

        <div style={{ marginTop: 56, fontSize: 74, fontWeight: 800, lineHeight: 1.1 }}>
          Learn Today.
        </div>
        <div style={{ fontSize: 74, fontWeight: 800, lineHeight: 1.1, color: '#ff9b32' }}>
          Build Your Future.
        </div>

        <div style={{ marginTop: 40, fontSize: 28, color: 'rgba(255,255,255,0.85)' }}>
          Practical online courses in Somali, English and Arabic.
        </div>
        <div style={{ marginTop: 20, fontSize: 22, color: 'rgba(255,255,255,0.6)' }}>
          Web Development · Design · Marketing · Business · English
        </div>
      </div>
    ),
    size,
  );
}

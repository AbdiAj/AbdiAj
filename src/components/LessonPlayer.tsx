'use client';

import { useEffect, useRef, useState } from 'react';
import { PlayIcon, FileIcon } from './Icons';

/**
 * Renders the lesson video when the lesson has one, and the written lesson otherwise.
 * Playback position is remembered per lesson in the browser so learners can resume.
 */
export default function LessonPlayer({
  lessonId,
  title,
  videoUrl,
  poster,
  content,
  labels,
}: {
  lessonId: string;
  title: string;
  videoUrl: string | null;
  poster: string;
  content: string | null;
  labels: { transcript: string };
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState(false);
  const storageKey = `baro:lesson:${lessonId}:t`;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    try {
      const saved = Number(window.localStorage.getItem(storageKey));
      if (saved > 0 && Number.isFinite(saved)) video.currentTime = saved;
    } catch {
      /* storage unavailable — playback still works */
    }

    let last = 0;
    function onTimeUpdate() {
      if (!video) return;
      if (video.currentTime - last < 5) return;
      last = video.currentTime;
      try {
        window.localStorage.setItem(storageKey, String(video.currentTime));
      } catch {
        /* ignore */
      }
    }

    video.addEventListener('timeupdate', onTimeUpdate);
    return () => video.removeEventListener('timeupdate', onTimeUpdate);
  }, [storageKey]);

  const showVideo = Boolean(videoUrl) && !error;

  return (
    <div>
      {showVideo ? (
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-lift">
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <video
            ref={videoRef}
            src={videoUrl ?? undefined}
            poster={poster}
            controls
            preload="metadata"
            playsInline
            onError={() => setError(true)}
            className="h-full w-full"
          >
            {title}
          </video>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card">
          <div
            className="flex items-center gap-4 px-6 py-5 text-white"
            style={{ background: 'linear-gradient(135deg,#1f47e0 0%,#0f172a 100%)' }}
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15">
              {videoUrl ? <PlayIcon width={18} height={18} /> : <FileIcon width={18} height={18} />}
            </span>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wide text-brand-200">{labels.transcript}</p>
              <h2 className="truncate text-lg font-bold">{title}</h2>
            </div>
          </div>
        </div>
      )}

      {content && (
        <article className="mt-6 rounded-2xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
          <LessonContent content={content} />
        </article>
      )}
    </div>
  );
}

/** Renders the lesson body: paragraphs, lists, and fenced code blocks. */
export function LessonContent({ content }: { content: string }) {
  const blocks = content.split(/```/);

  return (
    <div className="prose-content max-w-none">
      {blocks.map((block, index) => {
        if (index % 2 === 1) {
          const firstBreak = block.indexOf('\n');
          const code = firstBreak === -1 ? block : block.slice(firstBreak + 1);
          const language = firstBreak === -1 ? '' : block.slice(0, firstBreak).trim();
          return (
            <div key={`code-${index}`} className="my-5 overflow-hidden rounded-xl bg-ink-900">
              {language && (
                <div className="border-b border-white/10 px-4 py-2 text-xs font-medium uppercase tracking-wide text-ink-400">
                  {language}
                </div>
              )}
              <pre className="overflow-x-auto p-4 text-sm leading-relaxed text-ink-100">
                <code>{code.replace(/\n$/, '')}</code>
              </pre>
            </div>
          );
        }

        return block
          .split('\n\n')
          .filter((paragraph) => paragraph.trim().length > 0)
          .map((paragraph, paragraphIndex) => {
            const lines = paragraph.split('\n');
            const isList = lines.every((line) => /^\s*([-*]|\d+\.)\s+/.test(line));
            if (isList) {
              const ordered = /^\s*\d+\./.test(lines[0]);
              const items = lines.map((line) => line.replace(/^\s*([-*]|\d+\.)\s+/, ''));
              const ListTag = ordered ? 'ol' : 'ul';
              return (
                <ListTag
                  key={`list-${index}-${paragraphIndex}`}
                  className={ordered ? 'mb-4 list-decimal space-y-1 ps-6 text-ink-600' : undefined}
                >
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ListTag>
              );
            }
            return <p key={`p-${index}-${paragraphIndex}`}>{paragraph}</p>;
          });
      })}
    </div>
  );
}

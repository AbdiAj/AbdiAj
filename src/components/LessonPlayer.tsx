'use client';

import VideoPlayer, { type VideoPlayerStrings } from './VideoPlayer';
import { FileIcon, InfoIcon } from './Icons';

export type LessonPlayerStrings = VideoPlayerStrings & {
  sampleNotice: string;
  readingLesson: string;
  noVideoYet: string;
};

/**
 * Renders a lesson: the video player when the lesson has a video, and the written
 * lesson body underneath. Lessons without a video show the reading view only —
 * no placeholder player and no fabricated media source.
 */
export default function LessonPlayer({
  lessonId,
  title,
  videoUrl,
  poster,
  content,
  strings,
  durationLabel,
}: {
  lessonId: string;
  title: string;
  videoUrl: string | null;
  poster: string;
  content: string | null;
  strings: LessonPlayerStrings;
  durationLabel: string;
}) {
  const isSampleClip = Boolean(videoUrl?.startsWith('/media/'));

  return (
    <div>
      {videoUrl ? (
        <>
          <VideoPlayer
            src={videoUrl}
            poster={poster}
            title={title}
            storageKey={lessonId}
            strings={strings}
          />
          {isSampleClip && (
            <p className="mt-2.5 flex items-start gap-2 text-xs text-ink-500">
              <InfoIcon width={14} height={14} className="mt-0.5 shrink-0 text-ink-400" />
              {strings.sampleNotice}
            </p>
          )}
        </>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card">
          <div
            className="flex items-center gap-4 px-6 py-5 text-white"
            style={{ background: 'linear-gradient(135deg,#1f47e0 0%,#0f172a 100%)' }}
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15">
              <FileIcon width={18} height={18} />
            </span>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wide text-brand-200">
                {strings.readingLesson} · {durationLabel}
              </p>
              <h2 className="truncate text-lg font-bold">{title}</h2>
            </div>
          </div>
          <p className="flex items-start gap-2 border-t border-ink-100 bg-ink-50/70 px-6 py-3 text-xs text-ink-500">
            <InfoIcon width={14} height={14} className="mt-0.5 shrink-0 text-ink-400" />
            {strings.noVideoYet}
          </p>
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

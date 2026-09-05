'use client';

import { useState } from 'react';
import Image from 'next/image';
import VideoPlayer, { type VideoPlayerStrings } from './VideoPlayer';
import { PlayFilled } from './Icons';

/**
 * Course card media: shows the thumbnail until the visitor asks for the preview,
 * so the video is only downloaded when it is actually wanted.
 */
export default function CoursePreview({
  src,
  poster,
  title,
  strings,
}: {
  src: string;
  poster: string;
  title: string;
  strings: VideoPlayerStrings & { previewLabel: string };
}) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return <VideoPlayer src={src} poster={poster} title={title} strings={strings} className="rounded-none" />;
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group/preview relative block aspect-[16/10] w-full overflow-hidden bg-ink-100"
      aria-label={`${strings.previewLabel}: ${title}`}
    >
      <Image
        src={poster}
        alt={title}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 380px"
        className="object-cover transition-transform duration-500 group-hover/preview:scale-105"
      />
      <span className="absolute inset-0 grid place-items-center bg-black/25 transition-colors duration-300 group-hover/preview:bg-black/35">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-white/95 text-brand-700 shadow-lift transition-transform duration-300 group-hover/preview:scale-105">
          <PlayFilled width={22} height={22} className="ms-1" />
        </span>
      </span>
      <span className="badge absolute bottom-3 start-3 bg-ink-900/80 text-white backdrop-blur">
        {strings.previewLabel}
      </span>
    </button>
  );
}

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  PlayFilled,
  PauseIcon,
  VolumeIcon,
  MutedIcon,
  FullscreenIcon,
  ExitFullscreenIcon,
  RewindIcon,
  ForwardIcon,
  AlertIcon,
} from './Icons';
import { cn } from '@/lib/utils';

export type VideoPlayerStrings = {
  play: string;
  pause: string;
  mute: string;
  unmute: string;
  fullscreen: string;
  exitFullscreen: string;
  back10: string;
  forward10: string;
  seek: string;
  volume: string;
  loading: string;
  errorTitle: string;
  errorBody: string;
  retry: string;
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${rest.toString().padStart(2, '0')}`;
}

/**
 * Video player with its own controls: play/pause, 10s skip, seek, volume,
 * fullscreen, poster, loading and error states.
 *
 * Playback position is remembered per lesson so a learner can resume, and the
 * whole surface is keyboard operable (space, arrows, m, f).
 */
export default function VideoPlayer({
  src,
  poster,
  title,
  storageKey,
  strings,
  onEnded,
  className,
}: {
  src: string;
  poster?: string;
  title: string;
  storageKey?: string;
  strings: VideoPlayerStrings;
  onEnded?: () => void;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const hideControlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  const persistKey = storageKey ? `baro:video:${storageKey}` : null;

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    hideControlsTimer.current = setTimeout(() => {
      if (!videoRef.current?.paused) setControlsVisible(false);
    }, 2600);
  }, []);

  // Restore the saved position once metadata is available.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !persistKey) return;
    function onMeta() {
      try {
        const saved = Number(window.localStorage.getItem(persistKey as string));
        if (video && saved > 0 && Number.isFinite(saved) && saved < video.duration - 2) {
          video.currentTime = saved;
        }
      } catch {
        /* storage unavailable — playback still works */
      }
    }
    video.addEventListener('loadedmetadata', onMeta);
    return () => video.removeEventListener('loadedmetadata', onMeta);
  }, [persistKey]);

  useEffect(() => {
    function onFullscreenChange() {
      setFullscreen(document.fullscreenElement === wrapperRef.current);
    }
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(
    () => () => {
      if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    },
    [],
  );

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => setFailed(true));
    } else {
      video.pause();
    }
    revealControls();
  }

  function skip(seconds: number) {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.min(Math.max(0, video.currentTime + seconds), video.duration || 0);
    revealControls();
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    revealControls();
  }

  async function toggleFullscreen() {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    try {
      if (document.fullscreenElement === wrapper) await document.exitFullscreen();
      else await wrapper.requestFullscreen();
    } catch {
      /* fullscreen refused (iOS Safari inline video) — controls still work */
    }
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    // Let the range inputs handle their own arrow keys.
    if (target.tagName === 'INPUT') return;

    switch (event.key) {
      case ' ':
      case 'k':
        event.preventDefault();
        togglePlay();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        skip(-10);
        break;
      case 'ArrowRight':
        event.preventDefault();
        skip(10);
        break;
      case 'm':
        event.preventDefault();
        toggleMute();
        break;
      case 'f':
        event.preventDefault();
        void toggleFullscreen();
        break;
      default:
        break;
    }
  }

  if (failed) {
    return (
      <div
        className={cn(
          'flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-6 text-center',
          className,
        )}
        role="alert"
      >
        <span className="grid h-12 w-12 place-items-center rounded-full bg-red-100 text-red-600">
          <AlertIcon width={22} height={22} />
        </span>
        <p className="font-semibold text-red-900">{strings.errorTitle}</p>
        <p className="max-w-sm text-sm text-red-700">{strings.errorBody}</p>
        <button
          type="button"
          className="btn-secondary btn-sm"
          onClick={() => {
            setFailed(false);
            setLoading(true);
            videoRef.current?.load();
          }}
        >
          {strings.retry}
        </button>
      </div>
    );
  }

  const progress = duration > 0 ? (current / duration) * 100 : 0;
  const bufferedPercent = duration > 0 ? (buffered / duration) * 100 : 0;

  return (
    <div
      ref={wrapperRef}
      className={cn(
        'group/player relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-lift focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2',
        className,
      )}
      onMouseMove={revealControls}
      onMouseLeave={() => {
        if (playing) setControlsVisible(false);
      }}
      onKeyDown={onKeyDown}
      role="region"
      aria-label={title}
      tabIndex={0}
    >
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        preload="metadata"
        playsInline
        className="h-full w-full bg-black"
        onClick={togglePlay}
        onPlay={() => {
          setPlaying(true);
          revealControls();
        }}
        onPause={() => {
          setPlaying(false);
          setControlsVisible(true);
        }}
        onWaiting={() => setLoading(true)}
        onCanPlay={() => setLoading(false)}
        onLoadedMetadata={(event) => {
          setDuration(event.currentTarget.duration);
          setVolume(event.currentTarget.volume);
          setMuted(event.currentTarget.muted);
          setLoading(false);
        }}
        onTimeUpdate={(event) => {
          const video = event.currentTarget;
          setCurrent(video.currentTime);
          if (video.buffered.length > 0) {
            setBuffered(video.buffered.end(video.buffered.length - 1));
          }
          if (persistKey && Math.floor(video.currentTime) % 5 === 0) {
            try {
              window.localStorage.setItem(persistKey, String(video.currentTime));
            } catch {
              /* ignore */
            }
          }
        }}
        onEnded={() => {
          setPlaying(false);
          setControlsVisible(true);
          if (persistKey) {
            try {
              window.localStorage.removeItem(persistKey);
            } catch {
              /* ignore */
            }
          }
          onEnded?.();
        }}
        onError={() => {
          setLoading(false);
          setFailed(true);
        }}
      >
        {title}
      </video>

      {/* Loading spinner */}
      {loading && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/30">
          <span
            className="h-10 w-10 animate-spin rounded-full border-[3px] border-white/30 border-t-white"
            role="status"
            aria-label={strings.loading}
          />
        </div>
      )}

      {/* Big play button while paused */}
      {!playing && !loading && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={strings.play}
          className="absolute inset-0 grid place-items-center bg-black/25 transition-colors duration-300 hover:bg-black/35"
        >
          <span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 text-brand-700 shadow-lift transition-transform duration-300 hover:scale-105">
            <PlayFilled width={26} height={26} className="ms-1" />
          </span>
        </button>
      )}

      {/* Controls */}
      <div
        className={cn(
          'absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-2.5 pt-9 transition-opacity duration-300 sm:px-4',
          controlsVisible || !playing ? 'opacity-100' : 'opacity-0',
        )}
      >
        {/* Seek bar */}
        <div className="relative flex items-center">
          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-white/25">
            <div className="h-full bg-white/30" style={{ width: `${bufferedPercent}%` }} />
          </div>
          <div
            className="pointer-events-none absolute start-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand-500"
            style={{ width: `${progress}%` }}
          />
          <label htmlFor={`seek-${storageKey ?? 'video'}`} className="sr-only">
            {strings.seek}
          </label>
          <input
            id={`seek-${storageKey ?? 'video'}`}
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={current}
            onChange={(event) => {
              const video = videoRef.current;
              if (!video) return;
              video.currentTime = Number(event.target.value);
              setCurrent(Number(event.target.value));
            }}
            className="relative z-10 h-4 w-full cursor-pointer appearance-none bg-transparent accent-brand-500 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
            aria-valuetext={`${formatTime(current)} / ${formatTime(duration)}`}
          />
        </div>

        <div className="mt-1 flex items-center gap-1.5 text-white sm:gap-2.5">
          <ControlButton onClick={togglePlay} label={playing ? strings.pause : strings.play}>
            {playing ? <PauseIcon width={18} height={18} /> : <PlayFilled width={18} height={18} />}
          </ControlButton>

          <ControlButton onClick={() => skip(-10)} label={strings.back10} className="hidden sm:inline-flex">
            <RewindIcon width={17} height={17} />
          </ControlButton>
          <ControlButton onClick={() => skip(10)} label={strings.forward10} className="hidden sm:inline-flex">
            <ForwardIcon width={17} height={17} />
          </ControlButton>

          <span className="ms-1 select-none font-mono text-xs tabular-nums text-white/90">
            {formatTime(current)} / {formatTime(duration)}
          </span>

          <div className="ms-auto flex items-center gap-1.5">
            <div className="group/volume flex items-center">
              <ControlButton onClick={toggleMute} label={muted ? strings.unmute : strings.mute}>
                {muted || volume === 0 ? (
                  <MutedIcon width={18} height={18} />
                ) : (
                  <VolumeIcon width={18} height={18} />
                )}
              </ControlButton>
              <label htmlFor={`volume-${storageKey ?? 'video'}`} className="sr-only">
                {strings.volume}
              </label>
              <input
                id={`volume-${storageKey ?? 'video'}`}
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(event) => {
                  const video = videoRef.current;
                  if (!video) return;
                  const next = Number(event.target.value);
                  video.volume = next;
                  video.muted = next === 0;
                  setVolume(next);
                  setMuted(next === 0);
                }}
                className="h-1.5 w-0 cursor-pointer accent-white opacity-0 transition-all duration-300 focus:w-16 focus:opacity-100 group-hover/volume:w-16 group-hover/volume:opacity-100 sm:w-16 sm:opacity-100"
              />
            </div>

            <ControlButton
              onClick={toggleFullscreen}
              label={fullscreen ? strings.exitFullscreen : strings.fullscreen}
            >
              {fullscreen ? (
                <ExitFullscreenIcon width={17} height={17} />
              ) : (
                <FullscreenIcon width={17} height={17} />
              )}
            </ControlButton>
          </div>
        </div>
      </div>
    </div>
  );
}

function ControlButton({
  onClick,
  label,
  children,
  className,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-lg text-white transition duration-200 hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white active:scale-95',
        className,
      )}
    >
      {children}
    </button>
  );
}

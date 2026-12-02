import { useEffect, useRef, useState } from 'react'
import { ExternalLink, X } from 'lucide-react'
import type { Video } from '../lib/types'
import { youtubeId } from '../lib/youtube'

export default function VideoModal({ video, onClose }: { video: Video; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState('Loading video…')
  useEffect(() => {
    const old = document.activeElement as HTMLElement
    box.current?.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      old?.focus()
    }
  }, [])
  let embed = ''
  let watchUrl = ''
  try {
    const u = new URL(video.videoUrl)
    if (video.videoType === 'youtube') {
      const id = youtubeId(video.videoUrl)
      if (id && /^[\w-]{11}$/.test(id)) {
        embed = `https://www.youtube-nocookie.com/embed/${id}`
        watchUrl = `https://www.youtube.com/watch?v=${id}`
      }
    }
    if (video.videoType === 'vimeo') {
      const id = u.pathname.split('/').filter(Boolean).pop()
      if (id && /^\d+$/.test(id)) embed = `https://player.vimeo.com/video/${id}`
    }
  } catch {}
  return (
    <dialog
      ref={box}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-2xl border border-line bg-page p-0 text-ink shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      aria-labelledby="video-title"
    >
      <div className="p-4 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-accent-text">{video.isDemo ? 'Original motion sample' : 'Portfolio video'}</p>
            <h3 id="video-title" className="mt-1 text-lg font-bold text-ink sm:text-xl">
              {video.title}
            </h3>
          </div>
          <button type="button" className="btn btn-ghost btn-icon shrink-0 border border-line" onClick={onClose} aria-label="Close video">
            <X className="size-5" />
          </button>
        </div>
        {/* The video is sized to the screen height so the details and the YouTube button below it are always in view. */}
        <div className="mx-auto mt-4 aspect-video w-full max-w-[max(18rem,calc((100dvh_-_17rem)*16/9))] overflow-hidden rounded-xl bg-black">
          {video.videoType === 'mp4' ? (
            <video
              key={video.id}
              controls
              playsInline
              preload="metadata"
              poster={video.thumbnail || undefined}
              className="h-full w-full"
              onLoadedData={() => setStatus('')}
              onLoadedMetadata={() => setStatus('')}
              onError={() => setStatus('This video could not load. Please contact the studio or try again.')}
            >
              <source src={video.videoUrl} type="video/mp4" />
              <track kind="captions" src="/videos/samples.vtt" srcLang="en" label="English" default />
            </video>
          ) : embed ? (
            <iframe
              src={embed}
              title={video.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              onLoad={() => setStatus('')}
            />
          ) : (
            <p className="grid h-full place-items-center p-6 text-center text-sm text-white/70">Invalid video link. Please update the portfolio data.</p>
          )}
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="min-w-0 space-y-2 text-sm">
            {status && (
              <p role="status" className="text-ink-faint">
                {status}
              </p>
            )}
            {(video.description || video.isDemo) && (
              <p className="text-ink-muted">
                {video.description}
                {video.isDemo ? ' This is an original website demonstration, not client work.' : ''}
              </p>
            )}
          </div>
          {watchUrl && (
            <a className="btn btn-outline btn-sm shrink-0 self-start" href={watchUrl} target="_blank" rel="noopener noreferrer">
              Watch on YouTube
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </dialog>
  )
}

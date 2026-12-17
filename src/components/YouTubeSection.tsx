import { useState } from 'react';
import { ArrowUpRight, Play, Youtube } from 'lucide-react';
import { isPlaceholder, siteConfig } from '../config/siteConfig';
import { Reveal } from './Reveal';

export function YouTubeSection() {
  const [activeVideoIds, setActiveVideoIds] = useState<Record<string, boolean>>({});
  const { youtube } = siteConfig;

  const activateVideo = (id: string) => {
    setActiveVideoIds((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      id="youtube"
      className="border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F8FAFC] dark:bg-[#081224] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                {youtube.eyebrow} ·{' '}
                <a
                  href={youtube.channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-[#1D4ED8]/40 dark:decoration-[#60A5FA]/40 underline-offset-4 hover:decoration-current"
                >
                  {youtube.channelHandle}
                </a>
              </p>
              <h2
                className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B172A] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                {youtube.headline}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {youtube.subheading}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={youtube.channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] px-5 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap"
              >
                <Youtube className="h-4 w-4" aria-hidden="true" />
                <span>Subscribe</span>
              </a>
              <a
                href={youtube.channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] hover:border-[#2563EB] px-4 py-2.5 text-sm font-semibold text-[#0B172A] dark:text-white transition-colors whitespace-nowrap"
              >
                <span>Watch on YouTube</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </Reveal>

        {/* Responsive 6-Video Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {youtube.videos.map((video, idx) => {
            const hasRealId = !isPlaceholder(video.videoId);
            const isPlaying = Boolean(activeVideoIds[video.id]);

            return (
              <Reveal key={video.id} delayMs={(idx % 3) * 50}>
                <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A]">
                  <div className="relative aspect-video w-full bg-[#0B172A]">
                    {hasRealId ? (
                      isPlaying ? (
                        <iframe
                          className="h-full w-full"
                          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(
                            video.videoId.trim()
                          )}?autoplay=1&rel=0`}
                          title={video.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          loading="lazy"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => activateVideo(video.id)}
                          aria-label={`Play video: ${video.title}`}
                          className="group relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0B172A] cursor-pointer"
                        >
                          <img
                            src={`https://i.ytimg.com/vi/${encodeURIComponent(video.videoId.trim())}/hqdefault.jpg`}
                            alt={video.title}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover opacity-85 transition-transform duration-300 group-hover:scale-105"
                          />
                          <span className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-[#C2410C] text-white shadow-md transition-transform duration-150 group-hover:scale-110">
                            <Play className="h-6 w-6 fill-current ml-0.5" aria-hidden="true" />
                          </span>
                        </button>
                      )
                    ) : (
                      <a
                        href={youtube.channelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B172A] to-[#122340] p-6 text-center transition-colors hover:from-[#122340] hover:to-[#1B3259]"
                      >
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#FB923C] transition-transform duration-150 group-hover:scale-105">
                          <Play className="h-5 w-5 fill-current ml-0.5" aria-hidden="true" />
                        </span>
                        <p className="mt-3 font-mono text-xs text-slate-300">
                          {video.videoId}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Open {youtube.channelHandle} on YouTube
                        </p>
                      </a>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{video.category}</span>
                        {video.duration && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{video.duration}</span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-base font-semibold text-[#0B172A] dark:text-white leading-snug">
                        {video.title}
                      </h3>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                      <a
                        href={
                          hasRealId
                            ? `https://www.youtube.com/watch?v=${encodeURIComponent(video.videoId.trim())}`
                            : youtube.channelUrl
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline"
                      >
                        <span>Watch on YouTube</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
} from 'lucide-react';
import { isPlaceholder, siteConfig } from '../config/siteConfig';
import { Reveal } from './Reveal';

interface SocialAndFaqSectionProps {
  onPlaceholderNotice: (label: string) => void;
}

export function SocialAndFaqSection({ onPlaceholderNotice }: SocialAndFaqSectionProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(siteConfig.faq.items[0]?.id ?? null);

  const socialCards = [
    {
      id: 'facebook',
      name: 'Facebook',
      handle: isPlaceholder(siteConfig.links.facebookUrl)
        ? '[ADD HERE: Facebook Page URL]'
        : 'Pocket Portal Academy',
      url: siteConfig.links.facebookUrl,
      description: 'Workshop announcements, live session recaps, and community posts.',
      icon: Facebook,
    },
    {
      id: 'instagram',
      name: 'Instagram',
      handle: siteConfig.links.instagramHandle,
      url: siteConfig.links.instagramUrl,
      description: 'Visual AI tips, short workflow reels, and campus highlights.',
      icon: Instagram,
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      handle: isPlaceholder(siteConfig.links.linkedinUrl)
        ? '[ADD HERE: LinkedIn Page URL]'
        : 'Pocket Portal Academy',
      url: siteConfig.links.linkedinUrl,
      description: 'Enterprise AI perspectives, FDP/MDP updates, and leadership briefs.',
      icon: Linkedin,
    },
    {
      id: 'youtube',
      name: 'YouTube',
      handle: siteConfig.links.youtubeHandle,
      url: siteConfig.links.youtubeChannelUrl,
      description: 'Full-length Agentic AI walkthroughs, demos, and recorded talks.',
      icon: Youtube,
    },
  ];

  const hasFacebookPlugin = !isPlaceholder(siteConfig.links.facebookPagePluginUrl);

  const visibleTestimonials = siteConfig.testimonials.showSection
    ? siteConfig.testimonials.items.filter(
        (t) => !isPlaceholder(t.quote) && !isPlaceholder(t.name)
      )
    : [];

  return (
    <>
      {/* Section 10: Social Media Hub */}
      <section
        id="social"
        className="border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F8FAFC] dark:bg-[#081224] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                {siteConfig.social.eyebrow}
              </p>
              <h2
                className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B172A] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                {siteConfig.social.headline}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {siteConfig.social.subheading}
              </p>
            </div>
          </Reveal>

          {/* 4 Social Platform Cards */}
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {socialCards.map((platform) => {
              const Icon = platform.icon;
              const configured = !isPlaceholder(platform.url);

              return (
                <div
                  key={platform.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2563EB]/10 text-[#1D4ED8] dark:bg-[#2563EB]/20 dark:text-[#60A5FA]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {platform.name}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-[#0B172A] dark:text-white">
                      {platform.name}
                    </h3>
                    <p className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400 break-all">
                      {platform.handle}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {platform.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                    {configured ? (
                      <a
                        href={platform.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#060E1D] hover:border-[#2563EB] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] px-4 py-2 text-sm font-semibold text-[#0B172A] dark:text-white transition-colors"
                      >
                        <span>Follow</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onPlaceholderNotice(
                            `${platform.name} URL is not configured yet. Add your ${platform.name} link in src/config/siteConfig.ts under siteConfig.links.`
                          )
                        }
                        className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060E1D] px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:border-[#2563EB] transition-colors cursor-pointer"
                      >
                        <span>Follow</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Facebook Page Plugin */}
          <div className="mt-8">
            <div className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] p-6">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                    Facebook Page Embed
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#0B172A] dark:text-white">
                    Pocket Portal Academy on Facebook
                  </h3>
                </div>
                <Facebook className="h-5 w-5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
              </div>

              <div className="mt-5 flex-1">
                {hasFacebookPlugin ? (
                  <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-white">
                    <iframe
                      title="Pocket Portal Academy Facebook Page Plugin"
                      src={`https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(
                        siteConfig.links.facebookPagePluginUrl.trim()
                      )}&tabs=timeline&width=500&height=380&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true`}
                      width="100%"
                      height="380"
                      style={{ border: 'none', overflow: 'hidden' }}
                      scrolling="no"
                      frameBorder="0"
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="flex h-full min-h-[300px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#060E1D] p-6 text-center">
                    <Facebook className="h-9 w-9 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                    <p className="mt-4 font-display text-base font-semibold text-[#0B172A] dark:text-white">
                      Facebook Page Plugin Ready
                    </p>
                    <p className="mt-2 max-w-sm font-mono text-xs text-slate-600 dark:text-slate-400">
                      [ADD HERE: facebookPagePluginUrl in siteConfig.ts]
                    </p>
                    <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Once your public Facebook Page URL is added to <code className="text-slate-700 dark:text-slate-200">siteConfig.ts</code>, the official Facebook Page timeline embed loads automatically here.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 11: Testimonials (Hidden until real testimonials are populated and enabled in siteConfig.ts) */}
      {visibleTestimonials.length > 0 && (
        <section
          id="testimonials"
          className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#060E1D] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                {siteConfig.testimonials.eyebrow}
              </p>
              <h2
                className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B172A] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                {siteConfig.testimonials.headline}
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {visibleTestimonials.map((item) => (
                <figure
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B172A] p-6"
                >
                  <blockquote className="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="mt-6 border-t border-slate-200 dark:border-slate-800 pt-4">
                    <p className="font-display text-sm font-bold text-[#0B172A] dark:text-white">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      {item.role} · {item.organization}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                      {item.program}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 12: FAQ Accordion */}
      <section
        id="faq"
        className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#060E1D] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                {siteConfig.faq.eyebrow}
              </p>
              <h2
                className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B172A] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                {siteConfig.faq.headline}
              </h2>
            </div>
          </Reveal>

          <div className="mt-10 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {siteConfig.faq.items.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                    >
                      <div>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {item.topic}
                        </span>
                        <span className="mt-1 block font-display text-base sm:text-lg font-semibold text-[#0B172A] dark:text-white">
                          {item.question}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#2563EB] dark:text-[#60A5FA]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>

                  {isOpen && (
                    <div
                      id={`faq-panel-${item.id}`}
                      className="pb-6 pr-8 text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

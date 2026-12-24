import { siteConfig } from '../config/siteConfig';
import { Reveal } from './Reveal';

export function CorporateClientsSection() {
  const { title, items } = siteConfig.corporateClients;
  // Duplicate once so the marquee scrolls seamlessly in a continuous horizontal loop
  const trackItems = [...items, ...items];

  return (
    <section
      id="clients"
      className="border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F8FAFC] dark:bg-[#081224] py-16 sm:py-20 overflow-hidden"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
              Enterprise &amp; Academic Collaborations
            </p>
            <h2
              className="mt-2.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B172A] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {title}
            </h2>
          </div>
        </Reveal>
      </div>

      {/* Continuous Horizontal Rotating Logo Strip */}
      <div
        className="client-marquee-container relative mt-10 w-full overflow-x-auto sm:overflow-hidden"
        aria-label={title}
      >
        {/* Subtle edge fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 z-10 w-16 md:w-28 bg-gradient-to-r from-[#F8FAFC] dark:from-[#081224] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 z-10 w-16 md:w-28 bg-gradient-to-l from-[#F8FAFC] dark:from-[#081224] to-transparent"
        />

        <div className="client-marquee-track items-stretch gap-5 px-4 sm:px-0 py-2">
          {trackItems.map((client, idx) => {
            const isDuplicate = idx >= items.length;
            return (
              <div
                key={`${client.id}-${idx}`}
                aria-hidden={isDuplicate ? true : undefined}
                className="flex w-44 sm:w-52 shrink-0 flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white px-4 py-3.5 shadow-xs transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="flex h-16 sm:h-20 w-full items-center justify-center">
                  <img
                    src={client.logoUrl}
                    alt={isDuplicate ? '' : client.name}
                    loading="lazy"
                    decoding="async"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <p className="mt-2 line-clamp-1 text-center text-[11px] font-medium text-slate-600">
                  {client.name}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

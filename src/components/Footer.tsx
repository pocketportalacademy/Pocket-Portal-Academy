import { ArrowUp, Database, Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';
import { isPlaceholder, siteConfig } from '../config/siteConfig';

interface FooterProps {
  onSelectProgram: (programTitle: string) => void;
  onOpenLegal: (type: 'privacy' | 'terms') => void;
  onOpenAdmin: () => void;
  onPlaceholderNotice: (message: string) => void;
}

export function Footer({
  onSelectProgram,
  onOpenLegal,
  onOpenAdmin,
  onPlaceholderNotice,
}: FooterProps) {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socialIcons = [
    { name: 'Facebook', url: siteConfig.links.facebookUrl, icon: Facebook },
    { name: 'Instagram', url: siteConfig.links.instagramUrl, icon: Instagram },
    { name: 'LinkedIn', url: siteConfig.links.linkedinUrl, icon: Linkedin },
    { name: 'YouTube', url: siteConfig.links.youtubeChannelUrl, icon: Youtube },
  ];

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-[#0B172A] text-slate-300">
      <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToTop();
              }}
              aria-label={siteConfig.brand.name}
              className="inline-flex items-center rounded-xl bg-white px-3.5 py-2 shadow-xs transition-opacity hover:opacity-95"
            >
              <img
                src={siteConfig.brand.logoUrl}
                alt={siteConfig.brand.logoAlt}
                className="h-12 w-auto object-contain"
              />
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
              {siteConfig.brand.tagline}
            </p>
            <p className="mt-4 text-xs text-slate-400">
              Email:{' '}
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="font-medium text-slate-200 hover:text-[#60A5FA]"
              >
                {siteConfig.contact.email}
              </a>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Phone:{' '}
              <a
                href={`tel:+${siteConfig.contact.whatsappNumber.replace(/[^\d]/g, '')}`}
                className="font-medium text-slate-200 hover:text-[#60A5FA]"
              >
                {siteConfig.contact.phoneDisplay}
              </a>
            </p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-400">
              Location:{' '}
              <span className="font-medium text-slate-200">{siteConfig.contact.location}</span>
            </p>

            {/* Social Icons */}
            <div className="mt-6 flex items-center gap-2.5">
              {socialIcons.map((item) => {
                const Icon = item.icon;
                const configured = !isPlaceholder(item.url);

                return configured ? (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.name}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 hover:border-[#60A5FA] hover:text-white transition-colors"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    key={item.name}
                    type="button"
                    aria-label={`${item.name} (configure link)`}
                    onClick={() =>
                      onPlaceholderNotice(
                        `${item.name} link is not configured yet. Add it in src/config/siteConfig.ts under siteConfig.links.`
                      )
                    }
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:border-[#60A5FA] hover:text-white transition-colors cursor-pointer"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white">Quick Links</h3>
            <ul className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
              {siteConfig.navigation.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.id);
                    }}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Programs Links */}
          <div className="lg:col-span-5">
            <h3 className="font-display text-sm font-semibold text-white">Programs</h3>
            <ul className="mt-4 grid grid-cols-1 gap-y-2.5 sm:grid-cols-2 sm:gap-x-6 text-sm">
              {siteConfig.programs.map((program) => (
                <li key={program.id}>
                  <button
                    type="button"
                    onClick={() => onSelectProgram(program.title)}
                    className="text-left text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {program.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Back to Top Bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
            <span>
              © {siteConfig.brand.copyrightYear} {siteConfig.brand.name}. All rights reserved.
            </span>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#2563EB]/50 bg-[#2563EB]/15 hover:bg-[#2563EB]/25 px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
            >
              <Database className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
              <span>Admin Database</span>
            </button>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Top</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

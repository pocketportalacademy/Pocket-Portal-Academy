import { useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, FileText, Search, Table2, X } from 'lucide-react';

interface KeynotesModalProps {
  open: boolean;
  onClose: () => void;
}

type CategoryKey = 'all' | 'fdp' | 'mdp' | 'keynote' | 'skill';

interface SessionRow {
  date: string;
  programme: string;
  host: string;
}

interface SessionGroup {
  key: Exclude<CategoryKey, 'all'>;
  title: string;
  shortLabel: string;
  rows: SessionRow[];
}

const PDF_URL = '/assets/aistudio/Dr_Saumendra_Mohanty_FDP_MDP_Keynotes_List_db11aba9.pdf';

const SESSION_GROUPS: SessionGroup[] = [
  {
    key: 'fdp',
    title: 'Faculty Development Programmes',
    shortLabel: 'FDPs',
    rows: [
      {
        date: 'Jun 2024',
        programme: 'Exploring Data Analytics & AI',
        host: 'Atal Bihari Vajpayee School of Management & Entrepreneurship, JNU',
      },
      {
        date: 'Oct 2024',
        programme: 'Mastering Data Analytics',
        host: 'SSN School of Management',
      },
      {
        date: 'Jan 2025',
        programme: 'Weeklong FDP',
        host: 'Maharaja Agrasen Institute of Technology, Delhi',
      },
      {
        date: 'Jan 2025',
        programme: 'ML with Orange',
        host: 'Tribhuvan University, Nepal',
      },
      {
        date: 'Jan 2025',
        programme: 'ML with Orange',
        host: 'Kathmandu University, Nepal',
      },
      {
        date: 'Mar 2025',
        programme: 'Research Methodology',
        host: 'SSN School of Management, Chennai',
      },
      {
        date: 'Apr 2025',
        programme: 'AI and Research Methods',
        host: 'Ramaiya College',
      },
      {
        date: 'May 2025',
        programme: 'FDP',
        host: 'Maharaja Surajmal Institute',
      },
      {
        date: 'Jun 2025',
        programme: 'Python Inside Excel',
        host: 'Host not listed',
      },
      {
        date: 'Jun 2025',
        programme: 'AI for Academicians',
        host: 'Host not listed',
      },
      {
        date: 'Nov 2025',
        programme: 'Advanced Research Methods',
        host: 'Lloyd Business School',
      },
      {
        date: 'Dec 2025',
        programme: 'AI for Research',
        host: 'Chandigarh University (Apex Institute of Technology)',
      },
      {
        date: '18 Dec 2025',
        programme: 'AI Tools for Data Driven Decision Making (online)',
        host: 'Army Institute of Management & Technology',
      },
      {
        date: '26 Mar 2026',
        programme: 'AI for Smart University Operations: From Gen AI to Intelligent Automations',
        host: 'Bennett University, Greater Noida',
      },
      {
        date: '28 Jul 2026',
        programme:
          'Tools for Literature Review & Research Discovery (Scite AI, Semantic Scholar, Elicit, Claude Connectors)',
        host: "Bharati Vidyapeeth's College of Engineering, Delhi",
      },
      {
        date: '16 Oct 2026',
        programme: 'Modern SEO with AI & Agentic AI',
        host: 'ABVSME, JNU, New Delhi',
      },
      {
        date: '26 Nov 2026',
        programme: 'Building AI Workflows with Automation Platforms (90-minute online session)',
        host: 'K J Somaiya School of Engineering',
      },
      {
        date: '7 Dec 2026',
        programme:
          'AICTE-ATAL: Ethical Use of AI Tools in Academic Research & Paper Writing (two sessions)',
        host: 'GNIOT Institute of Professional Studies, Greater Noida',
      },
      {
        date: '8 Dec 2026',
        programme: 'International FDP: Agentic AI Application Development (speaker)',
        host: 'iBase Electrosoft with Priyadarshini College of Engineering, Nagpur',
      },
    ],
  },
  {
    key: 'mdp',
    title: 'Management Development Programmes',
    shortLabel: 'MDPs',
    rows: [
      {
        date: 'Jan 2024',
        programme: 'Analytics Tools & Techniques for Business (BSNL Management Trainees)',
        host: 'ALTTC Ghaziabad',
      },
      {
        date: 'Sep 2024',
        programme: 'HR Analytics (50+ HR executives)',
        host: 'Lloyd Business School & IBM Analytics Lab',
      },
      {
        date: 'Nov 2024',
        programme: 'Marketing Analytics for Business Insight (50+ marketing professionals)',
        host: 'Host not listed',
      },
      {
        date: 'Nov 2024',
        programme: 'Strategic Business Management through Analytics',
        host: 'FOSTIMA Business School',
      },
      {
        date: '9 May 2026',
        programme: 'Building CRM for Lead Capture with Agentic AI',
        host: 'Reality Tree, Noida',
      },
      {
        date: '14 Sep 2026',
        programme:
          'AI and Technology Integration in Education (Bhutan government school teachers and principals)',
        host: 'BIMTECH',
      },
      {
        date: '26 Sep 2026',
        programme: 'HR Applications Using AI Technology at Workplace (one day)',
        host: 'Lloyd Executive Education with IBM Career Education',
      },
      {
        date: '8 Oct 2026',
        programme: 'Academic Leadership Programme: AI for Schools (Bhutan)',
        host: 'BIMTECH',
      },
      {
        date: '24 Oct 2026',
        programme: 'Generative & Agentic AI for Productivity',
        host: 'CLAAS, Kasauli (organised by L&T EduTech)',
      },
      {
        date: '25 Nov 2026',
        programme: 'What AI Can Do for Business',
        host: 'CLAAS Global Suppliers Meet, Faridabad',
      },
      {
        date: '9 Dec 2026',
        programme: 'Building ERP Applications Using AI (one day)',
        host: 'True Steels Private Limited, Chandigarh',
      },
      {
        date: '14 Dec 2026',
        programme: 'AI and Technology Integration in Education (3 hours, Bhutan)',
        host: 'BIMTECH',
      },
    ],
  },
  {
    key: 'keynote',
    title: 'Keynote and Expert Sessions',
    shortLabel: 'Keynotes',
    rows: [
      {
        date: 'Nov 2024',
        programme: 'Keynote: AI for Business',
        host: 'SME Channels Awards, Delhi',
      },
      {
        date: 'Jan 2025',
        programme: 'Keynote: 2nd SOMTU Graduate Conference',
        host: 'Tribhuvan University, Kathmandu',
      },
      {
        date: 'Feb 2025',
        programme: 'Keynote and panel moderator: Fintech Conclave',
        host: 'K.R. Mangalam University',
      },
      {
        date: 'Feb 2025',
        programme: 'AI Workshop and felicitation',
        host: 'MAHSA University, Malaysia',
      },
      {
        date: 'Dec 2025',
        programme: 'Keynote: TECH4SUSTAIN, ICETSB-2025',
        host: 'Tribhuvan University, Kathmandu',
      },
      {
        date: '30 Jun 2026',
        programme: 'Keynote expert talk on Agentic AI (PGDM orientation)',
        host: 'Lloyd Business School',
      },
      {
        date: '31 Jul 2026',
        programme: 'Expert session on AI for MBA orientation',
        host: 'Chandigarh University',
      },
      {
        date: '13 Aug 2026',
        programme: 'Keynote: AI 2026, From Prediction to Autonomous Action',
        host: 'Lloyd Institute of Management & Technology',
      },
      {
        date: '19 Aug 2026',
        programme: 'Guest of Honour: Innovathon 2026 Grand Finale',
        host: 'BIMTECH, Greater Noida',
      },
      {
        date: '21 Aug 2026',
        programme: 'Evaluation committee member: MSME Idea Hackathon 6.0',
        host: 'AIC-BIMTECH',
      },
      {
        date: '30 Oct 2026',
        programme: 'Session Chair: AICTE–VAANI National Conference',
        host: 'Lloyd Business School',
      },
      {
        date: '30–31 Oct 2026',
        programme: 'Keynote Speaker: ATAL VAANI Conference (AICTE)',
        host: 'Lloyd Business School',
      },
      {
        date: '28 Nov 2026',
        programme: 'Mentoring session on Business Analytics & AI',
        host: 'Asian Business School, Noida',
      },
    ],
  },
  {
    key: 'skill',
    title: 'Short-Term Skill Courses',
    shortLabel: 'Skill Courses',
    rows: [
      {
        date: 'May 2024',
        programme: 'Practitioner Course in Data Analytics & AI (5 days)',
        host: 'Host not listed',
      },
      {
        date: 'Feb–Mar 2025',
        programme: 'Python for Beginners series',
        host: 'Lloyd Business School',
      },
      {
        date: 'Feb 2025',
        programme: 'Machine & Deep Learning with Orange (3 days)',
        host: 'Nepal',
      },
      {
        date: 'Apr 2025',
        programme: 'Foundation Session in Leadership in AI',
        host: 'Host not listed',
      },
      {
        date: 'Apr–Jun 2025',
        programme: 'AI for Leadership (12-week executive programme)',
        host: 'Host not listed',
      },
      {
        date: 'Jun 2025',
        programme: 'AI & Gen AI Model Building for Fraud Detection',
        host: 'Nepal Clearing House',
      },
      {
        date: 'Aug 2025',
        programme: 'AI & Gen AI Model Building for Insurance',
        host: 'Sanima Insurance, Nepal',
      },
      {
        date: 'Oct 2025',
        programme: 'AI & Gen AI Model Building for Insurance',
        host: 'Shikhar Insurance, Nepal',
      },
      {
        date: 'Jan 2026',
        programme: 'AI & Gen AI Model Building for Insurance',
        host: 'NLG Insurance, Nepal',
      },
      {
        date: '18 Oct – 1 Nov 2026',
        programme: 'PhDVisor Activity Lab research seminar (12 hours, online)',
        host: 'GradXs Global Education',
      },
      {
        date: '10 Nov 2026',
        programme: "Webinar: AI Won't Replace You, But Someone Using AI Might",
        host: 'Sri Guru Tegh Bahadur Khalsa College',
      },
      {
        date: '15 Nov 2026',
        programme: 'AI & ML, Data Skills, Agentic AI and Vibe Coding (2 hours, online)',
        host: 'Ram Lal Anand College, under AIC-BIMTECH YIP',
      },
    ],
  },
];

const TOTAL_COUNT = SESSION_GROUPS.reduce((sum, group) => sum + group.rows.length, 0);

export function KeynotesModal({ open, onClose }: KeynotesModalProps) {
  const [viewMode, setViewMode] = useState<'web' | 'pdf'>('web');
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SESSION_GROUPS.filter((g) => activeCategory === 'all' || g.key === activeCategory)
      .map((g) => ({
        ...g,
        rows: q
          ? g.rows.filter(
              (r) =>
                r.date.toLowerCase().includes(q) ||
                r.programme.toLowerCase().includes(q) ||
                r.host.toLowerCase().includes(q)
            )
          : g.rows,
      }))
      .filter((g) => g.rows.length > 0);
  }, [activeCategory, searchQuery]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="FDP/MDP & Keynote Sessions"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1D]/85 p-3 sm:p-5 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] shadow-2xl"
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
              As of 21 December 2026 · {TOTAL_COUNT} Sessions
            </p>
            <h2 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-[#0B172A] dark:text-white">
              Dr. Saumendra Mohanty: FDP / MDP Programmes and Keynotes
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              role="tablist"
              aria-label="View mode"
              className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#060E1D] p-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'web'}
                onClick={() => setViewMode('web')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'web'
                    ? 'bg-[#0B172A] dark:bg-[#2563EB] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B172A] dark:hover:text-white'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Web View</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'pdf'}
                onClick={() => setViewMode('pdf')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'pdf'
                    ? 'bg-[#0B172A] dark:bg-[#2563EB] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B172A] dark:hover:text-white'
                }`}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>PDF View</span>
              </button>
            </div>

            <a
              href={PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="Open original PDF in a new tab"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#060E1D] px-3 text-xs font-semibold text-[#0B172A] dark:text-white hover:border-[#2563EB]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open PDF</span>
            </a>

            <a
              href={PDF_URL}
              download="Dr_Saumendra_Mohanty_FDP_MDP_Keynotes_List.pdf"
              title="Download PDF"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] px-3 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Download</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close FDP/MDP & Keynote Sessions"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300 cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        {viewMode === 'pdf' ? (
          <div className="flex flex-1 flex-col bg-[#F8FAFC] dark:bg-[#060E1D]">
            <iframe
              src={PDF_URL}
              title="Dr. Saumendra Mohanty: FDP/MDP Programmes and Keynotes PDF"
              className="h-full w-full flex-1 border-0"
            />
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Filters & Search */}
            <div className="flex flex-col gap-3 border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#060E1D] px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    activeCategory === 'all'
                      ? 'bg-[#0B172A] dark:bg-[#2563EB] text-white'
                      : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-slate-700 dark:text-slate-300 hover:border-[#2563EB]'
                  }`}
                >
                  All ({TOTAL_COUNT})
                </button>
                {SESSION_GROUPS.map((group) => (
                  <button
                    key={group.key}
                    type="button"
                    onClick={() => setActiveCategory(group.key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      activeCategory === group.key
                        ? 'bg-[#0B172A] dark:bg-[#2563EB] text-white'
                        : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B172A] text-slate-700 dark:text-slate-300 hover:border-[#2563EB]'
                    }`}
                  >
                    {group.shortLabel} ({group.rows.length})
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search institution, topic, year..."
                  aria-label="Search FDP/MDP and keynote sessions"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] py-1.5 pl-8 pr-3 text-xs text-[#0B172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            {/* Scrollable Structured Web View Tables */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-8">
              {filteredGroups.length === 0 ? (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#060E1D] p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                  No sessions matched &ldquo;{searchQuery}&rdquo;. Try clearing the search box.
                </div>
              ) : (
                filteredGroups.map((group) => (
                  <section key={group.key}>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#0B172A] dark:text-white">
                      {group.title}{' '}
                      <span className="font-mono text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                        ({group.rows.length})
                      </span>
                    </h3>

                    <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                      <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-[#0B172A] dark:bg-[#122340] text-white">
                            <th className="w-[140px] px-4 py-2.5 font-semibold">Date</th>
                            <th className="px-4 py-2.5 font-semibold">Programme</th>
                            <th className="w-[34%] px-4 py-2.5 font-semibold">Host</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#0B172A]">
                          {group.rows.map((row, idx) => (
                            <tr
                              key={`${group.key}-${idx}`}
                              className="align-top odd:bg-white even:bg-[#F8FAFC] dark:odd:bg-[#0B172A] dark:even:bg-[#081224]"
                            >
                              <td className="px-4 py-2.5 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                {row.date}
                              </td>
                              <td className="px-4 py-2.5 font-medium text-[#0B172A] dark:text-slate-100">
                                {row.programme}
                              </td>
                              <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">
                                {row.host}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

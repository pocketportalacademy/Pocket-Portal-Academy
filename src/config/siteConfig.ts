export interface NavItem {
  id: string;
  label: string;
}

export interface AudienceTab {
  id: 'students' | 'professionals';
  label: string;
  headline: string;
  summary: string;
  outcomes: string[];
  benefits: {
    title: string;
    detail: string;
  }[];
  ctaLabel: string;
  ctaTarget: 'programs' | 'corporate';
}

export interface ProgramItem {
  id: string;
  title: string;
  level: string;
  duration: string;
  mode: string;
  summary: string;
  whatYouWillBuild: string;
  featured?: boolean;
}

export interface AgenticStep {
  id: 'goal' | 'plan' | 'tools' | 'action' | 'review';
  stepNumber: string;
  label: string;
  shortDesc: string;
}

export interface AgenticUseCase {
  id: 'sales' | 'marketing' | 'hr' | 'finance' | 'operations';
  department: string;
  title: string;
  summary: string;
  steps: Record<AgenticStep['id'], string>;
}

export interface LearningPathStage {
  number: string;
  title: string;
  description: string;
  deliverable: string;
}

export interface YouTubeVideoItem {
  id: string;
  videoId: string;
  title: string;
  category: string;
  duration: string;
}

export type GalleryCategory = 'All' | 'Workshops' | 'FDPs' | 'Corporate' | 'Students' | 'Events';

export interface GalleryItem {
  id: string;
  category: Exclude<GalleryCategory, 'All'>;
  title: string;
  caption: string;
  imageUrl: string;
  placeholderLabel: string;
}

export interface InstagramPostItem {
  id: string;
  imageUrl: string;
  postUrl: string;
  caption: string;
  placeholderLabel: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  program: string;
  quote: string;
}

export interface FaqItem {
  id: string;
  topic: string;
  question: string;
  answer: string;
}

export function isPlaceholder(value: string | undefined | null): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return trimmed.length === 0 || trimmed.includes('[ADD HERE');
}

export const siteConfig = {
  brand: {
    name: 'Pocket Portal Academy',
    logoUrl: '/assets/pocket-portal-academy-logo.png',
    logoAlt: 'Pocket Portal Academy — AI & Agentic AI for Business',
    domain: 'pocketacademy.live',
    url: 'https://pocketacademy.live',
    tagline: 'Practical AI and Agentic AI training for students, professionals, and enterprises.',
    copyrightYear: '2026',
  },

  seo: {
    title: 'Pocket Portal Academy — AI & Agentic AI Training for Business',
    description:
      'Learn AI, build Agentic AI workflows, and grow business with practical programs for students and working professionals at Pocket Portal Academy.',
    keywords: [
      'AI training academy',
      'Agentic AI course',
      'AI for business',
      'AI trainer in India',
    ],
  },

  links: {
    workshopRegistrationUrl: 'https://drsaumendramohanty.online/#contact',
    founderWebsiteUrl: 'https://drsaumendramohanty.online',
    youtubeChannelUrl: 'https://www.youtube.com/@PocketPortalAcademy',
    youtubeHandle: '@PocketPortalAcademy',
    brochureUrl: '[ADD HERE: Direct URL to Pocket Portal Academy Brochure PDF]',
    facebookUrl: '[ADD HERE: https://www.facebook.com/your-page]',
    facebookPagePluginUrl: '[ADD HERE: https://www.facebook.com/your-page]',
    instagramUrl: 'https://www.instagram.com/saumendra.mohanty.9/',
    instagramHandle: '@saumendra.mohanty.9',
    linkedinUrl: 'https://www.linkedin.com/in/dr-saumendra-mohanty-84933a18/',
  },

  contact: {
    email: 'pocketportalacademy@gmail.com',
    whatsappNumber: '919953171410',
    whatsappPrefillText: 'Hello Pocket Portal Academy, I would like to learn more about your AI and Agentic AI programs.',
    phoneDisplay: '+91 99531 71410',
    location: 'A 0818, A Unit, 8th Floor, ATS Bouquet, Plot No. A2/2, Sec-132, Noida, Uttar Pradesh, India — PIN Code: 201304',
    successResponseMessage: 'Thank you for your query, we will revert back immediately.',
  },

  navigation: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'programs', label: 'Programs' },
    { id: 'agentic-ai', label: 'Agentic AI' },
    { id: 'founder', label: 'Founder' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'social', label: 'Social' },
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'Contact' },
  ] as NavItem[],

  images: {
    heroVisual: 'https://drive.google.com/thumbnail?id=1c_CQVgRGrCsJL6dv5LqOy1Dh4VPMucMb&sz=w1200',
    heroVisualAlt: 'Pocket Portal Academy — Bhutan Academic Leadership Program on AI in Education (December 2026)',
    aboutVisual: '/src/assets/images/about_ai_systems_1797478592180.jpg',
    aboutVisualAlt: 'Modular architectural blocks illustrating hands-on AI system design',
    approachVisual: 'https://drive.google.com/thumbnail?id=1-wEcpvS3HspyU7PLWHgb0GnsDjypvYIE&sz=w1200',
    approachVisualAlt: 'GIPS ATAL Faculty Development Program interactive session audience (2026)',
  },

  hero: {
    kicker: 'AI & Agentic AI Training Academy · India & Global',
    headline: 'Learn AI. Build Agents. Grow Business.',
    subheading:
      'Hands-on training that helps students and working professionals turn Generative AI and Agentic AI into practical workflows across sales, marketing, analytics, CRM, ERP, and operations.',
    primaryCta: 'Register for Workshop',
    secondaryCta: 'Explore Programs',
    highlights: [
      {
        label: 'Focus',
        value: 'Applied AI & Agentic Workflows',
      },
      {
        label: 'Format',
        value: 'Learn by Building Real Use Cases',
      },
      {
        label: 'Audience',
        value: 'Students, Professionals & Enterprises',
      },
    ],
  },

  about: {
    eyebrow: 'About Pocket Portal Academy',
    headline: 'Built for real business execution, not passive theory.',
    intro:
      'Pocket Portal Academy bridges the gap between rapidly evolving AI capabilities and day-to-day business execution. Every program centers on structured practice, domain workflows, and measurable outcomes.',
    mission: {
      title: 'Our Mission',
      description:
        'Equip students, working professionals, faculty, and MSMEs with practical fluency in AI tools, prompt engineering, and Agentic AI automation they can apply immediately.',
    },
    vision: {
      title: 'Our Vision',
      description:
        'Make business-ready AI literacy and agentic workflow skills accessible across campuses and organizations in India and beyond.',
    },
    approach: {
      title: 'The "Learn by Doing" Approach',
      description:
        'Instead of slide-heavy lectures, learners dissect real business bottlenecks, configure AI agents and automations live, test outputs critically, and present working solutions.',
      principles: [
        'Start from a real business problem before choosing an AI tool.',
        'Build structured, repeatable workflows rather than one-off prompts.',
        'Keep human judgment, data hygiene, and review loops built into every agent.',
      ],
    },
  },

  whoItsFor: {
    eyebrow: 'Who It Is For',
    headline: 'Tailored pathways for campus learners and industry teams.',
    tabs: [
      {
        id: 'students',
        label: 'Students',
        headline: 'Graduate with practical AI portfolios, not just classroom concepts.',
        summary:
          'Designed for undergraduate, postgraduate, and MBA/BBA/engineering students who want to stand out with applied business AI projects and agentic workflow skills.',
        outcomes: [
          'Master structured prompting, research synthesis, and AI-assisted business analysis.',
          'Build functional mini-agents and no-code/low-code workflow automations.',
          'Analyze datasets and build clear executive visual stories with AI tools.',
          'Present a capstone business project demonstrating real problem-solving.',
        ],
        benefits: [
          {
            title: 'Portfolio-Ready Work',
            detail: 'Leave each module with a documented business workflow or prototype you can demonstrate in interviews.',
          },
          {
            title: 'Cross-Functional Fluency',
            detail: 'Understand how AI applies across marketing, sales, finance, HR, and operations before your first role.',
          },
          {
            title: 'Industry Context',
            detail: 'Learn from real enterprise case patterns rather than isolated textbook exercises.',
          },
        ],
        ctaLabel: 'Explore Programs',
        ctaTarget: 'programs',
      },
      {
        id: 'professionals',
        label: 'Working Professionals',
        headline: 'Automate repetitive work and lead AI adoption inside your business.',
        summary:
          'Built for managers, founders, MSME owners, consultants, educators, and functional teams seeking practical productivity gains and Agentic AI deployment.',
        outcomes: [
          'Map repetitive team workflows and redesign them with Generative & Agentic AI.',
          'Integrate AI into CRM, ERP, lead generation, reporting, and customer communication.',
          'Establish practical review guardrails for accuracy, privacy, and brand consistency.',
          'Lead internal workshops, pilot projects, and AI adoption roadmaps.',
        ],
        benefits: [
          {
            title: 'Immediate Productivity Gains',
            detail: 'Apply templates, agents, and automation blueprints to active workplace tasks from week one.',
          },
          {
            title: 'Business-First Perspective',
            detail: 'Focus on ROI, workflow reliability, and team adoption—without requiring a software engineering background.',
          },
          {
            title: 'Enterprise & MSME Customization',
            detail: 'Adapt workshops and Management Development Programs (MDPs) to your team’s exact tools and KPIs.',
          },
        ],
        ctaLabel: 'Book Corporate Training',
        ctaTarget: 'corporate',
      },
    ] as AudienceTab[],
  },

  programs: [
    {
      id: 'ai-foundations-business',
      title: 'AI Foundations for Business',
      level: 'Beginner',
      duration: '[ADD HERE: Duration]',
      mode: '[ADD HERE: Mode — e.g. Live Online / Hybrid]',
      summary:
        'A clear, structured introduction to how modern AI models work, where they create business value, and how to apply them safely across everyday roles.',
      whatYouWillBuild:
        'A personal AI Business Playbook with reusable prompt frameworks, role-specific workflows, and an AI adoption checklist.',
    },
    {
      id: 'generative-ai-productivity',
      title: 'Generative AI for Productivity',
      level: 'Beginner to Intermediate',
      duration: '[ADD HERE: Duration]',
      mode: '[ADD HERE: Mode — e.g. Live Online / Hybrid]',
      summary:
        'Accelerate research, document drafting, presentations, spreadsheets, and meeting intelligence using structured Generative AI techniques.',
      whatYouWillBuild:
        'An end-to-end daily productivity system combining custom assistants, document templates, and automated meeting-to-action briefs.',
    },
    {
      id: 'agentic-ai-workflow-automation',
      title: 'Agentic AI and Workflow Automation',
      level: 'Intermediate',
      duration: '[ADD HERE: Duration]',
      mode: '[ADD HERE: Mode — e.g. Live Online / Hybrid]',
      summary:
        'Move beyond single prompts to autonomous multi-step agents that plan, call tools, trigger business apps, and run human-in-the-loop reviews.',
      whatYouWillBuild:
        'A working multi-step Agentic AI workflow that ingests inputs, executes actions across connected tools, and logs verified outputs.',
      featured: true,
    },
    {
      id: 'ai-marketing-lead-generation',
      title: 'AI for Marketing and Lead Generation',
      level: 'Beginner to Intermediate',
      duration: '[ADD HERE: Duration]',
      mode: '[ADD HERE: Mode — e.g. Live Online / Hybrid]',
      summary:
        'Design audience research pipelines, campaign content systems, landing copy, and automated lead qualification flows powered by AI.',
      whatYouWillBuild:
        'An automated lead research, personalized outreach, and multi-channel content campaign workflow ready for deployment.',
    },
    {
      id: 'ai-crm-erp',
      title: 'AI for CRM and ERP',
      level: 'Intermediate',
      duration: '[ADD HERE: Duration]',
      mode: '[ADD HERE: Mode — e.g. Live Online / Hybrid]',
      summary:
        'Connect AI assistants and automation logic to customer pipelines, ticketing, inventory summaries, and operational ERP workflows.',
      whatYouWillBuild:
        'A CRM/ERP automation blueprint covering lead enrichment, follow-up drafting, exception alerts, and management summaries.',
    },
    {
      id: 'data-analytics-visualization-ai',
      title: 'Data Analytics and Visualization with AI',
      level: 'Beginner to Intermediate',
      duration: '[ADD HERE: Duration]',
      mode: '[ADD HERE: Mode — e.g. Live Online / Hybrid]',
      summary:
        'Clean messy business datasets, uncover trends, validate calculations, and build clear decision dashboards using AI-assisted analytics workflows.',
      whatYouWillBuild:
        'An interactive business analytics report and KPI visualization narrative generated and verified from raw business data.',
    },
    {
      id: 'corporate-msme-workshops',
      title: 'Corporate and MSME Workshops',
      level: 'Custom (Teams & Leadership)',
      duration: '[ADD HERE: Duration — e.g. Half-Day / Full-Day / Multi-Day]',
      mode: '[ADD HERE: On-Site / Live Online / Hybrid]',
      summary:
        'Tailored MDPs, FDPs, and hands-on corporate sessions designed around your organization’s industry, departments, and workflow priorities.',
      whatYouWillBuild:
        'Department-specific AI workflow pilots, governance guidelines, and an actionable 30-60-90 day team adoption plan.',
    },
  ] as ProgramItem[],

  agenticAI: {
    eyebrow: 'Agentic AI in Business',
    headline: 'How an AI Agent turns a business objective into completed work.',
    subheading:
      'Unlike basic chat prompts, Agentic AI follows an iterative loop—breaking down a goal, selecting the right business tools, executing actions, and reviewing outputs before sign-off.',
    steps: [
      {
        id: 'goal',
        stepNumber: '01',
        label: 'Goal',
        shortDesc: 'Define the business objective, constraints, and success criteria.',
      },
      {
        id: 'plan',
        stepNumber: '02',
        label: 'Plan',
        shortDesc: 'Decompose the goal into ordered sub-tasks and decision checkpoints.',
      },
      {
        id: 'tools',
        stepNumber: '03',
        label: 'Tools',
        shortDesc: 'Connect to CRM, ERP, email, spreadsheets, knowledge bases, and APIs.',
      },
      {
        id: 'action',
        stepNumber: '04',
        label: 'Action',
        shortDesc: 'Execute each workflow step automatically and compile outputs.',
      },
      {
        id: 'review',
        stepNumber: '05',
        label: 'Review',
        shortDesc: 'Verify quality, log exceptions, and trigger human approval when needed.',
      },
    ] as AgenticStep[],
    useCases: [
      {
        id: 'sales',
        department: 'Sales',
        title: 'Inbound Lead Qualification & Proposal Prep',
        summary: 'Shorten response times from hours to minutes while keeping account reps in control of final pricing.',
        steps: {
          goal: 'Qualify every new inbound inquiry and prepare a tailored discovery brief within 5 minutes.',
          plan: 'Enrich company profile, score fit against ICP criteria, check CRM history, and draft a response.',
          tools: 'CRM database, web company lookup, product knowledge base, and email drafting tool.',
          action: 'Updates CRM lead record, assigns priority tier, and prepares a personalized discovery email.',
          review: 'Sales rep verifies tone and commercial terms, clicks approve, and logs feedback to refine scoring.',
        },
      },
      {
        id: 'marketing',
        department: 'Marketing',
        title: 'Campaign Research & Multi-Channel Adaptation',
        summary: 'Turn one webinar, product note, or market insight into consistent assets across channels.',
        steps: {
          goal: 'Repurpose a product brief into aligned email, LinkedIn, and landing-page drafts.',
          plan: 'Extract key audience pain points, map channel formats, check brand voice rules, and schedule drafts.',
          tools: 'Brand style guide, analytics sheet, content calendar, and campaign copy templates.',
          action: 'Generates structured copy variants with clear hooks and CTA recommendations per channel.',
          review: 'Marketing lead reviews factual accuracy and compliance before publishing to the schedule.',
        },
      },
      {
        id: 'hr',
        department: 'HR',
        title: 'Candidate Screening & Onboarding Coordination',
        summary: 'Reduce administrative bottlenecks so HR teams spend more time on interviews and culture.',
        steps: {
          goal: 'Organize incoming applications against role criteria and prepare structured interview guides.',
          plan: 'Parse resumes against must-have skills, flag gaps objectively, and draft role-specific questions.',
          tools: 'Applicant tracker, job description matrix, calendar scheduler, and onboarding checklist.',
          action: 'Produces a standardized candidate summary table and sends interview slot options.',
          review: 'Hiring manager audits shortlist decisions to ensure fairness and zero bias before advancing.',
        },
      },
      {
        id: 'finance',
        department: 'Finance',
        title: 'Invoice Reconciliation & Variance Alerts',
        summary: 'Spot discrepancies early and generate clean weekly cash-flow summaries from ERP exports.',
        steps: {
          goal: 'Match vendor invoices against purchase orders and highlight anomalies before payment runs.',
          plan: 'Extract line items, cross-check PO quantities and tax codes, and group mismatches by severity.',
          tools: 'ERP ledger export, PO register, spreadsheet calculator, and finance exception tracker.',
          action: 'Flags duplicate or mismatched invoices and drafts vendor clarification notes.',
          review: 'Finance controller verifies flagged entries and signs off on approved payment batches.',
        },
      },
      {
        id: 'operations',
        department: 'Operations',
        title: 'Order Exception Monitoring & Vendor Follow-Up',
        summary: 'Keep fulfillment schedules predictable by catching supply or SLA delays proactively.',
        steps: {
          goal: 'Detect delayed shipments or low-stock SKUs early and trigger timely replenishment actions.',
          plan: 'Compare daily inventory against reorder thresholds, inspect vendor ETAs, and prioritize risks.',
          tools: 'ERP inventory feed, supplier SLA sheet, messaging gateway, and operations dashboard.',
          action: 'Compiles a daily risk digest and drafts prioritized supplier status inquiries.',
          review: 'Operations manager confirms priority overrides and tracks resolution status.',
        },
      },
    ] as AgenticUseCase[],
  },

  learningPath: {
    eyebrow: 'Learning Path',
    headline: 'Four structured stages from concept to live demonstration.',
    stages: [
      {
        number: '01',
        title: 'Learn',
        description:
          'Grasp core AI and Agentic AI principles through clear frameworks, business case breakdowns, and live demonstrations.',
        deliverable: 'Mental models & domain use-case map',
      },
      {
        number: '02',
        title: 'Practise',
        description:
          'Run guided hands-on labs using real prompts, datasets, and workflow builders with structured instructor feedback.',
        deliverable: 'Tested prompt kits & tool configurations',
      },
      {
        number: '03',
        title: 'Build a Project',
        description:
          'Design and assemble an applied AI or Agentic workflow tailored to your chosen business function or career track.',
        deliverable: 'Working business AI prototype',
      },
      {
        number: '04',
        title: 'Present',
        description:
          'Demonstrate your solution, walk through business impact and edge cases, and refine it for real-world deployment.',
        deliverable: 'Capstone showcase & portfolio artifact',
      },
    ] as LearningPathStage[],
  },

  founder: {
    eyebrow: 'Founder & Promoter',
    headline: 'Meet Dr. Saumendra Mohanty',
    roleLine: 'AI Trainer, Keynote Speaker & Digital Transformation Consultant',
    photoUrl: '/assets/aistudio/Dr_Saumendra_Mohanty_Photograph_f737db99.jpg',
    photoPlaceholderLabel: '[ADD HERE: Founder Photo — Dr. Saumendra Mohanty]',
    websiteLabel: 'Visit My Website',
    websiteUrl: 'https://drsaumendramohanty.online',
    bioSummary:
      'Dr. Saumendra Mohanty brings together over three decades of enterprise technology leadership and academic advisory to help universities, students, and business leaders adopt AI and Agentic AI practically.',
    academicRoles: [
      'Professor of Practice (Business Analytics & AI), Bennett University',
      'Professor & Advisor, Executive Education, Lloyd Business School',
      'Visiting Professor of AI & Advisor, Centre of Excellence in AI, BIMTECH',
      'Hon Professor of Practice, Chandigarh University',
    ],
    industryHighlights: [
      '35+ years of industry experience, including Wipro, Hughes Network Systems, Twilio, and ValueFirst (Tanla Platforms)',
      '100+ programs delivered on AI, ERP/CRM, and automation in the last 2 years',
      'FDPs, MDPs, and corporate workshops conducted across India, Nepal, and Malaysia',
      'Larsen & Toubro Edu Tech — Empanelled AI Freelance Corporate Trainer',
    ],
  },

  youtube: {
    eyebrow: 'YouTube Learning Hub',
    headline: 'Watch practical walkthroughs on @PocketPortalAcademy',
    subheading:
      'Explore recorded sessions, AI workflow breakdowns, and Agentic AI business tutorials from our official YouTube channel.',
    channelUrl: 'https://www.youtube.com/@PocketPortalAcademy',
    channelHandle: '@PocketPortalAcademy',
    videos: [
      {
        id: 'yt-1',
        videoId: 'uL3l6uX4auc',
        title: 'From Google AI Studio to a Live Web App: GitHub + Netlify + Firebase Deployment Tutorial',
        category: 'AI App Deployment',
        duration: '',
      },
      {
        id: 'yt-2',
        videoId: 'tW_xDptVCsc',
        title: 'Agentic AI for Beginners: Build a Real AI Project Using n8n, ChatGPT, Make.com & Google Sheets',
        category: 'Agentic AI',
        duration: '',
      },
      {
        id: 'yt-3',
        videoId: 'fbkcxkQV0ZU',
        title: 'How I Built a Full AI-Powered Business Outreach Campaign Using Claude, ChatGPT, Lovable & Make',
        category: 'Business Automation',
        duration: '',
      },
      {
        id: 'yt-4',
        videoId: 'k4Fhh8aP2fM',
        title: 'Build Your Faculty Research Website with AI in 30 Minutes: Lovable + Claude AI',
        category: 'AI for Academics',
        duration: '',
      },
      {
        id: 'yt-5',
        videoId: 'yUxpN4v_28I',
        title: 'Lead Capture from Website with AI Email Response & Dynamic Dashboard with Lovable and Make.com',
        category: 'Lead & CRM Workflows',
        duration: '',
      },
      {
        id: 'yt-6',
        videoId: 'syz9X0bJAzo',
        title: 'Dashboard CRM with Lovable AI',
        category: 'CRM & Dashboards',
        duration: '',
      },
    ] as YouTubeVideoItem[],
  },

  gallery: {
    eyebrow: 'Gallery',
    headline: 'Workshops, FDPs, corporate programs, and campus sessions.',
    subheading:
      'Filter by category and select any tile to inspect details in full view.',
    publicDriveFolderUrl: 'https://drive.google.com/drive/folders/1r8l2XYhMEasUxB89WTUUNNfiIJRDV_FL',
    categories: ['All', 'Workshops', 'FDPs', 'Corporate', 'Students', 'Events'] as GalleryCategory[],
    items: [
      {
        id: 'gal-1',
        category: 'Workshops',
        title: '[ADD HERE: Hands-On AI Workshop Photo 1]',
        caption: '[ADD HERE: Workshop caption — Venue, city, and focus topic]',
        imageUrl: '',
        placeholderLabel: '[ADD HERE: Workshops Photo 1]',
      },
      {
        id: 'gal-2',
        category: 'Workshops',
        title: '[ADD HERE: Agentic AI Workshop Photo 2]',
        caption: '[ADD HERE: Workshop caption — Participants building live workflows]',
        imageUrl: '',
        placeholderLabel: '[ADD HERE: Workshops Photo 2]',
      },
      {
        id: 'gal-3',
        category: 'FDPs',
        title: '[ADD HERE: Faculty Development Program Photo 1]',
        caption: '[ADD HERE: FDP caption — University / Business School name and date]',
        imageUrl: '',
        placeholderLabel: '[ADD HERE: FDPs Photo 1]',
      },
      {
        id: 'gal-4',
        category: 'FDPs',
        title: '[ADD HERE: Faculty Development Program Photo 2]',
        caption: '[ADD HERE: FDP caption — Interactive faculty session highlights]',
        imageUrl: '',
        placeholderLabel: '[ADD HERE: FDPs Photo 2]',
      },
      {
        id: 'gal-5',
        category: 'Corporate',
        title: '[ADD HERE: Corporate & MSME Training Photo 1]',
        caption: '[ADD HERE: Corporate MDP caption — Organization / industry cohort]',
        imageUrl: '',
        placeholderLabel: '[ADD HERE: Corporate Photo 1]',
      },
      {
        id: 'gal-6',
        category: 'Corporate',
        title: '[ADD HERE: Executive Leadership Session Photo 2]',
        caption: '[ADD HERE: Corporate session caption — AI strategy & automation lab]',
        imageUrl: '',
        placeholderLabel: '[ADD HERE: Corporate Photo 2]',
      },
      {
        id: 'gal-7',
        category: 'Students',
        title: '[ADD HERE: Student Bootcamp Photo 1]',
        caption: '[ADD HERE: Student session caption — Campus name and capstone demo]',
        imageUrl: '',
        placeholderLabel: '[ADD HERE: Students Photo 1]',
      },
      {
        id: 'gal-8',
        category: 'Students',
        title: '[ADD HERE: Student Project Showcase Photo 2]',
        caption: '[ADD HERE: Student presentation caption — Live AI agent demo]',
        imageUrl: '',
        placeholderLabel: '[ADD HERE: Students Photo 2]',
      },
      {
        id: 'gal-9',
        category: 'Events',
        title: '[ADD HERE: Keynote & Conference Photo 1]',
        caption: '[ADD HERE: Event caption — Keynote address across India, Nepal, or Malaysia]',
        imageUrl: '',
        placeholderLabel: '[ADD HERE: Events Photo 1]',
      },
      {
        id: 'gal-10',
        category: 'Events',
        title: '[ADD HERE: Panel Discussion & Summit Photo 2]',
        caption: '[ADD HERE: Event caption — Panel or academic summit details]',
        imageUrl: '',
        placeholderLabel: '[ADD HERE: Events Photo 2]',
      },
    ] as GalleryItem[],
  },

  corporateClients: {
    title: 'Partial list of AI Training Program Corporate Clients',
    items: [
      { id: 'lt-edutech', name: 'L&T EduTech', logoUrl: '/assets/clients/lt-edutech.png' },
      { id: 'claas', name: 'CLAAS', logoUrl: '/assets/clients/claas.png' },
      { id: 'smartbridge', name: 'SMARTBRIDGE', logoUrl: '/assets/clients/smartbridge.png' },
      { id: 'tspl', name: 'TSPL', logoUrl: '/assets/clients/tspl.png' },
      { id: 'reality-tree', name: 'Reality Tree', logoUrl: '/assets/clients/reality-tree.png' },
      {
        id: 'nepal-clearing-house',
        name: 'Nepal Clearing House',
        logoUrl: '/assets/clients/nepal-clearing-house.png',
      },
      {
        id: 'sanima-gic-insurance',
        name: 'Sanima GIC Insurance',
        logoUrl: '/assets/clients/sanima-gic-insurance.png',
      },
      {
        id: 'shikhar-insurance',
        name: 'Shikhar Insurance',
        logoUrl: '/assets/clients/shikhar-insurance.png',
      },
      { id: 'nlg-insurance', name: 'NLG Insurance', logoUrl: '/assets/clients/nlg-insurance.png' },
      {
        id: 'tribhuvan-university',
        name: 'Tribhuvan University',
        logoUrl: '/assets/clients/tribhuvan-university.png',
      },
      {
        id: 'kathmandu-university',
        name: 'Kathmandu University',
        logoUrl: '/assets/clients/kathmandu-university.png',
      },
      {
        id: 'infocom-solutions',
        name: 'Infocom Solutions (ISPL)',
        logoUrl: '/assets/clients/infocom-solutions.png',
      },
    ],
  },

  social: {
    eyebrow: 'Community & Social Channels',
    headline: 'Follow Pocket Portal Academy across platforms.',
    subheading:
      'Stay updated with upcoming workshops, Agentic AI walkthroughs, event snapshots, and business automation tips.',
    instagramPosts: [
      {
        id: 'ig-1',
        imageUrl: '',
        postUrl: '',
        caption: '[ADD HERE: Instagram Post 1 Caption]',
        placeholderLabel: '[ADD HERE: Instagram Post 1]',
      },
      {
        id: 'ig-2',
        imageUrl: '',
        postUrl: '',
        caption: '[ADD HERE: Instagram Post 2 Caption]',
        placeholderLabel: '[ADD HERE: Instagram Post 2]',
      },
      {
        id: 'ig-3',
        imageUrl: '',
        postUrl: '',
        caption: '[ADD HERE: Instagram Post 3 Caption]',
        placeholderLabel: '[ADD HERE: Instagram Post 3]',
      },
      {
        id: 'ig-4',
        imageUrl: '',
        postUrl: '',
        caption: '[ADD HERE: Instagram Post 4 Caption]',
        placeholderLabel: '[ADD HERE: Instagram Post 4]',
      },
      {
        id: 'ig-5',
        imageUrl: '',
        postUrl: '',
        caption: '[ADD HERE: Instagram Post 5 Caption]',
        placeholderLabel: '[ADD HERE: Instagram Post 5]',
      },
      {
        id: 'ig-6',
        imageUrl: '',
        postUrl: '',
        caption: '[ADD HERE: Instagram Post 6 Caption]',
        placeholderLabel: '[ADD HERE: Instagram Post 6]',
      },
    ] as InstagramPostItem[],
  },

  /**
   * TESTIMONIALS
   * Kept hidden (showSection: false) until real, attributable testimonials are added.
   * To publish this section: replace the [ADD HERE] entries with real participant quotes
   * and change `showSection` to `true`.
   */
  testimonials: {
    showSection: false,
    eyebrow: 'Participant Stories',
    headline: 'What learners and teams say.',
    items: [
      {
        id: 'test-1',
        name: '[ADD HERE: Participant Full Name]',
        role: '[ADD HERE: Role / Designation]',
        organization: '[ADD HERE: University or Company Name]',
        program: '[ADD HERE: Program Attended]',
        quote: '[ADD HERE: Verified participant testimonial quote]',
      },
      {
        id: 'test-2',
        name: '[ADD HERE: Participant Full Name]',
        role: '[ADD HERE: Role / Designation]',
        organization: '[ADD HERE: University or Company Name]',
        program: '[ADD HERE: Program Attended]',
        quote: '[ADD HERE: Verified participant testimonial quote]',
      },
      {
        id: 'test-3',
        name: '[ADD HERE: Participant Full Name]',
        role: '[ADD HERE: Role / Designation]',
        organization: '[ADD HERE: University or Company Name]',
        program: '[ADD HERE: Program Attended]',
        quote: '[ADD HERE: Verified participant testimonial quote]',
      },
    ] as TestimonialItem[],
  },

  faq: {
    eyebrow: 'Frequently Asked Questions',
    headline: 'Clear answers before you enroll.',
    items: [
      {
        id: 'faq-eligibility',
        topic: 'Eligibility',
        question: 'Who is eligible to join Pocket Portal Academy programs?',
        answer:
          'Programs are designed for college and management students, working professionals across business functions, faculty members, MSME owners, and corporate teams. Specific cohort prerequisites, if any, are listed here: [ADD HERE: Specific eligibility or batch requirements].',
      },
      {
        id: 'faq-coding',
        topic: 'Coding Needed',
        question: 'Do I need a coding or computer science background?',
        answer:
          'No prior programming experience is required for our business-focused AI and Agentic AI tracks. You will learn structured workflow design, no-code/low-code automation tools, and practical AI integration step by step. [ADD HERE: Optional note on technical track prerequisites if applicable].',
      },
      {
        id: 'faq-mode',
        topic: 'Mode',
        question: 'How are the sessions delivered (online, hybrid, or in-person)?',
        answer:
          'We deliver live interactive sessions and customized in-person workshops for campuses and corporate teams. Current batch schedule and mode details: [ADD HERE: Live Online / Weekend / Hybrid / On-Site schedule and recording access policy].',
      },
      {
        id: 'faq-certificate',
        topic: 'Certificate',
        question: 'Will I receive a certificate after completing a program?',
        answer:
          '[ADD HERE: Certificate details — e.g. completion criteria, project submission requirement, and whether a certificate of completion/participation is issued].',
      },
      {
        id: 'faq-fees',
        topic: 'Fees',
        question: 'What are the program fees and how can teams request corporate pricing?',
        answer:
          '[ADD HERE: Individual program fee structure, student pricing, installment details, or brochure link]. For customized corporate workshops, FDPs, and MDPs, please use the Contact form or "Book Corporate Training" button for a tailored proposal.',
      },
    ] as FaqItem[],
  },

  legal: {
    privacyPolicy: {
      title: 'Privacy Policy',
      lastUpdated: '[ADD HERE: Effective Date]',
      sections: [
        {
          heading: 'Information You Provide',
          body: 'When you submit an inquiry through the Pocket Portal Academy Contact Us form, we collect the details you voluntarily enter—your name, email address, phone number, organisation or institute, role (Student or Working Professional), program of interest, and consent confirmation—solely to respond to your request.',
        },
        {
          heading: 'How We Use Your Information',
          body: 'Your information is used to share requested program details, brochures, workshop schedules, or corporate training proposals. We do not sell or rent your personal contact information to third parties.',
        },
        {
          heading: 'Form Processing & External Links',
          body: 'Contact Us submissions are securely stored in Firebase Cloud Firestore with restricted administrator-only access. External links such as workshop registration, YouTube, LinkedIn, Instagram, Facebook, and WhatsApp are governed by those platforms’ respective privacy policies.',
        },
        {
          heading: 'Contact for Data Requests',
          body: 'To request correction or deletion of your inquiry data, write to pocketportalacademy@gmail.com.',
        },
      ],
    },
    termsOfUse: {
      title: 'Terms of Use',
      lastUpdated: '[ADD HERE: Effective Date]',
      sections: [
        {
          heading: 'Educational Purpose',
          body: 'All content, workshop descriptions, and workflow examples on pocketacademy.live are provided for educational and informational purposes.',
        },
        {
          heading: 'Program Details & Enrollment',
          body: 'Batch schedules, delivery formats, and program fees are confirmed directly during official enrollment or corporate engagement. [ADD HERE: Refund / cancellation policy details].',
        },
        {
          heading: 'Intellectual Property',
          body: 'Course curricula, visual workflows, and original training materials belong to Pocket Portal Academy and its founder unless otherwise attributed.',
        },
        {
          heading: 'Governing Terms',
          body: 'For official inquiries or permissions, contact pocketportalacademy@gmail.com. [ADD HERE: Applicable jurisdiction, e.g. Courts of New Delhi / Noida, India].',
        },
      ],
    },
  },
};

export function getWhatsAppUrl(): string | null {
  if (isPlaceholder(siteConfig.contact.whatsappNumber)) {
    return null;
  }
  const cleanDigits = siteConfig.contact.whatsappNumber.replace(/[^\d]/g, '');
  if (!cleanDigits) return null;
  const text = encodeURIComponent(siteConfig.contact.whatsappPrefillText);
  return `https://wa.me/${cleanDigits}?text=${text}`;
}

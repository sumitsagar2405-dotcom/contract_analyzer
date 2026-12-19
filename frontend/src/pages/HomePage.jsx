import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpenCheck,
  Building2,
  Check,
  CheckCircle2,
  Clock3,
  Database,
  FileSearch,
  FileUp,
  Lock,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Zap,
} from 'lucide-react';
import {
  AnimatedCounter,
  PageTransition,
  Reveal,
  SectionHeading,
} from '../components/ui/MotionPrimitives';
import { vakeelApi } from '../services/api';

const TRUSTED_FIRMS = [
  'Deshmukh & Partners',
  'Kaveri Capital Group',
  'Meridian Infra Ltd.',
  'BharatTech Legal Ops',
  'Singhania Advisory',
  'Veritas Counsel LLP',
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: FileUp,
    title: 'Upload Contract PDF or TXT',
    desc: 'Drag and drop agreements up to 10 MB. Our parser extracts full text, page metrics, and word counts straight into MongoDB.',
    endpoint: 'POST /contracts/upload',
  },
  {
    step: '02',
    icon: Sparkles,
    title: 'Gemini AI Legal Review',
    desc: 'Tailored prompts grounded in Indian Contract Law inspect every obligation, non-standard clause, and liability cap automatically.',
    endpoint: 'POST /analysis/analysis/{id}',
  },
  {
    step: '03',
    icon: ShieldCheck,
    title: 'Executive Risk Report',
    desc: 'Receive an overall risk rating, flagged clauses, plain-English explanations, and prioritized negotiation recommendations.',
    endpoint: 'GET /analysis/{analysis_id}',
  },
];

const CAPABILITIES = [
  {
    icon: Scale,
    title: 'Indian Contract Law Expertise',
    desc: 'Purpose-built prompts aligned with Indian commercial standards, arbitration clauses, indemnity norms, and jurisdiction terms.',
  },
  {
    icon: ShieldAlert,
    title: 'Automated Risk Flagging',
    desc: 'Classifies exposure across Low, Medium, High, and Critical tiers with exact clause references and remediation advice.',
  },
  {
    icon: BookOpenCheck,
    title: 'Plain-English Clause Breakdown',
    desc: 'Translates dense legalese into executive summaries and tags whether each clause is market-standard or non-standard.',
  },
  {
    icon: Database,
    title: 'Persistent Contract Vault',
    desc: 'Every uploaded agreement and AI report is securely indexed in MongoDB with full versioned analysis history.',
  },
  {
    icon: Clock3,
    title: '90% Faster First-Pass Review',
    desc: 'Trim days of manual redlining into seconds of structured legal intelligence before routing to senior counsel.',
  },
  {
    icon: Lock,
    title: 'Full Audit Trail & API Console',
    desc: 'Inspect raw JSON outputs, copy contract IDs, monitor endpoint latency, and export printable executive briefs.',
  },
];

const PRICING_TIERS = [
  {
    name: 'Boutique Practice',
    price: '₹9,999',
    period: '/month',
    desc: 'Ideal for independent advocates, startups, and small legal teams reviewing recurring agreements.',
    features: [
      'Up to 100 contract uploads / month',
      'PDF & TXT automated text extraction',
      'Key clause & risk flag detection',
      'Printable executive report export',
      'Email support',
    ],
    cta: 'Start Reviewing',
    to: '/upload',
    featured: false,
  },
  {
    name: 'Growth Legal Ops',
    price: '₹29,999',
    period: '/month',
    desc: 'Built for scaling corporate legal teams managing vendor MSAs, NDAs, and employment contracts.',
    features: [
      'Up to 750 contract uploads / month',
      'Full MongoDB contract & analysis vault',
      'Risk severity analytics dashboard',
      'Multi-run historical comparisons',
      'Priority onboarding & SLA support',
    ],
    cta: 'Open Dashboard',
    to: '/dashboard',
    featured: true,
  },
  {
    name: 'Enterprise Counsel',
    price: 'Custom',
    period: '',
    desc: 'Dedicated deployment for large law firms, NBFCs, and multi-entity Indian conglomerates.',
    features: [
      'Unlimited contract ingestion',
      'Private VPC / On-premise MongoDB',
      'Custom clause playbook tuning',
      'API access & webhook integrations',
      'Dedicated legal AI architect',
    ],
    cta: 'Contact Sales',
    to: '/contact',
    featured: false,
  },
];

export default function HomePage() {
  const [liveStats, setLiveStats] = useState({
    online: null,
    version: '1.0.0',
    contracts: 0,
    analyses: 0,
    words: 0,
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [rootRes, contractsRes, analysesRes] = await Promise.allSettled([
          vakeelApi.getRoot(),
          vakeelApi.listContracts(),
          vakeelApi.listAnalyses(),
        ]);
        if (!active) return;
        const contracts =
          contractsRes.status === 'fulfilled' ? contractsRes.value.contracts : [];
        const analyses =
          analysesRes.status === 'fulfilled' ? analysesRes.value.analyses : [];
        const words = contracts.reduce((acc, c) => acc + (c.word_count || 0), 0);
        setLiveStats({
          online: rootRes.status === 'fulfilled',
          version: rootRes.status === 'fulfilled' ? rootRes.value.data?.version || '1.0.0' : '1.0.0',
          contracts: contracts.length,
          analyses: analyses.length,
          words,
        });
      } catch {
        if (active) setLiveStats((s) => ({ ...s, online: false }));
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <PageTransition>
      {/* =========================== HERO =========================== */}
      <section className="relative overflow-hidden bg-navy-radial text-white">
        {/* Subtle Architectural Grid Overlay */}
        <div
          className="pointer-events-none absolute inset-0 bg-subtle-grid opacity-40"
          style={{ backgroundSize: '56px 56px' }}
        />
        {/* Glowing Ambient Brass Orbs */}
        <div className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-brass-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-16 sm:px-6 lg:px-8 lg:pb-28 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Hero Copy */}
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2.5 rounded-full border border-brass-400/30 bg-white/5 px-4 py-1.5 text-xs font-semibold text-brass-200 backdrop-blur-md"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    liveStats.online === true
                      ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                      : liveStats.online === false
                        ? 'bg-rose-400'
                        : 'animate-pulse bg-brass-300'
                  }`}
                />
                <span>
                  {liveStats.online === true
                    ? `Live FastAPI Engine v${liveStats.version} Connected`
                    : 'AI Legal Intelligence for Indian Contract Law'}
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mt-6 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
              >
                Review Every Contract with{' '}
                <span className="text-gold-shimmer italic">Executive Precision.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
              >
                VakeelAI transforms dense PDF and TXT agreements into structured legal briefs,
                highlighting hidden risks, non-standard clauses, and actionable recommendations
                calibrated for Indian corporate law.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                <Link to="/upload" className="btn-brass !px-7 !py-3.5 !text-sm">
                  <FileUp className="h-4 w-4" />
                  Analyze a Contract
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/dashboard" className="btn-ghost-light !px-6 !py-3.5 !text-sm">
                  Open Workspace
                </Link>
              </motion.div>

              {/* Hero Live KPI Strip */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.45 }}
                className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-6"
              >
                <div>
                  <p className="font-serif text-3xl font-bold text-white">
                    <AnimatedCounter value={liveStats.contracts} />
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-400">Vault Contracts</p>
                </div>
                <div>
                  <p className="font-serif text-3xl font-bold text-brass-300">
                    <AnimatedCounter value={liveStats.analyses} />
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-400">AI Reports</p>
                </div>
                <div>
                  <p className="font-serif text-3xl font-bold text-white">
                    <AnimatedCounter value={90} suffix="%" />
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-400">Faster Review</p>
                </div>
              </motion.div>
            </div>

            {/* Hero Animated Contract Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative lg:col-span-5"
            >
              <div className="relative animate-float rounded-2xl border border-white/15 bg-navy-900/90 p-6 shadow-2xl backdrop-blur-xl">
                {/* Top Card Chrome */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brass-500/15 text-brass-300">
                      <FileSearch className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">Master Services Agreement</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        MSA_FY2026_Final.pdf • 14 Pages
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-orange-400/30 bg-orange-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-300">
                    High Risk
                  </span>
                </div>

                {/* Clause Bars Preview */}
                <div className="mt-5 space-y-3">
                  {[
                    {
                      clause: 'Clause 7.2 — Unlimited Indemnity',
                      tag: 'CRITICAL',
                      color: 'bg-rose-500',
                      width: '92%',
                      tagClass: 'text-rose-300 bg-rose-500/15',
                    },
                    {
                      clause: 'Clause 11.4 — Unilateral Termination',
                      tag: 'HIGH',
                      color: 'bg-orange-500',
                      width: '74%',
                      tagClass: 'text-orange-300 bg-orange-500/15',
                    },
                    {
                      clause: 'Clause 4.1 — Confidentiality & NDA',
                      tag: 'STANDARD',
                      color: 'bg-emerald-500',
                      width: '26%',
                      tagClass: 'text-emerald-300 bg-emerald-500/15',
                    },
                  ].map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + idx * 0.15 }}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-slate-100">
                          {item.clause}
                        </span>
                        <span
                          className={`shrink-0 rounded px-2 py-0.5 font-mono text-[10px] font-bold ${item.tagClass}`}
                        >
                          {item.tag}
                        </span>
                      </div>
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: item.width }}
                          transition={{ duration: 0.9, delay: 0.7 + idx * 0.15 }}
                          className={`h-full rounded-full ${item.color}`}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* AI Recommendation Callout */}
                <div className="mt-5 rounded-xl border border-brass-400/25 bg-brass-500/10 p-3.5">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brass-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    VakeelAI Recommendation
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                    Cap total liability at 12 months of fees paid and introduce a mutual 30-day
                    cure period prior to termination for cause.
                  </p>
                </div>
              </div>

              {/* Floating Pill */}
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.9 }}
                className="absolute -bottom-5 -left-4 hidden items-center gap-2.5 rounded-xl border border-parchment-300 bg-white px-4 py-2.5 shadow-executive-lg sm:flex"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  <TrendingDown className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-navy-950">Review Time Reduced</p>
                  <p className="text-[11px] text-slate-500">4.2 hrs → 42 seconds</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =========================== TRUSTED BY =========================== */}
      <section className="border-b border-parchment-300 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
            Trusted by forward-thinking legal departments &amp; Indian law firms
          </p>
          <div className="mt-6 grid grid-cols-2 items-center gap-6 text-center sm:grid-cols-3 lg:grid-cols-6">
            {TRUSTED_FIRMS.map((firm) => (
              <div
                key={firm}
                className="flex items-center justify-center gap-1.5 font-serif text-base font-semibold text-navy-900/60 transition-colors hover:text-navy-950"
              >
                <Building2 className="h-4 w-4 text-brass-500/70" />
                <span>{firm}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================== HOW IT WORKS =========================== */}
      <section className="py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow="Seamless Workflow"
            title="From Raw Document to Boardroom-Ready Legal Brief"
            description="Every step connects directly to our FastAPI, MongoDB, and Gemini analysis pipeline with zero manual re-entry."
          />

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {WORKFLOW_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.step} delay={idx * 0.1}>
                  <div className="card-executive-hover relative flex h-full flex-col p-7">
                    <div className="flex items-start justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-brass-300 shadow-executive">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-serif text-4xl font-bold text-parchment-300">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-6 font-serif text-2xl font-semibold text-navy-950">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                      {item.desc}
                    </p>
                    <div className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-lg border border-parchment-300 bg-parchment-50 px-3 py-1.5 font-mono text-[11px] font-medium text-navy-800">
                      <Zap className="h-3 w-3 text-brass-600" />
                      {item.endpoint}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================== CAPABILITIES =========================== */}
      <section className="border-y border-parchment-300 bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Enterprise Capabilities"
              title="Built for High-Stakes Legal Operations"
              description="Move beyond generic document summarizers with structured clause extraction, risk severity scoring, and Indian statutory awareness."
            />
            <Link to="/solutions" className="btn-secondary w-fit">
              Explore Solutions
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <Reveal key={cap.title} delay={idx * 0.06}>
                  <div className="group h-full rounded-2xl border border-parchment-200 bg-parchment-50/70 p-6 transition-all duration-200 hover:border-brass-300 hover:bg-white hover:shadow-executive">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brass-100 text-brass-700 transition-colors group-hover:bg-navy-900 group-hover:text-brass-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-navy-950">{cap.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{cap.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================== LIVE WORKSPACE PULSE =========================== */}
      <section className="bg-navy-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-brass-300">
                <CheckCircle2 className="h-4 w-4" />
                Live Backend Telemetry
              </span>
              <h2 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">
                Real-Time Workspace Snapshot
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Metrics fetched directly from your live VakeelAI FastAPI &amp; MongoDB instance.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:col-span-7">
              {[
                { label: 'Contracts Stored', value: liveStats.contracts, accent: 'text-white' },
                { label: 'AI Analyses Run', value: liveStats.analyses, accent: 'text-brass-300' },
                { label: 'Words Parsed', value: liveStats.words, accent: 'text-emerald-300' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur"
                >
                  <p className={`font-serif text-3xl font-bold sm:text-4xl ${stat.accent}`}>
                    <AnimatedCounter value={stat.value} />
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================== PRICING =========================== */}
      <section className="py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow="Transparent Plans"
            title="Scalable Pricing for Modern Legal Teams"
            description="Start reviewing contracts immediately or tailor a private enterprise deployment for your organization."
          />

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {PRICING_TIERS.map((tier, idx) => (
              <Reveal key={tier.name} delay={idx * 0.1}>
                <div
                  className={`relative flex h-full flex-col rounded-2xl border p-7 transition-all duration-200 ${
                    tier.featured
                      ? 'border-brass-400 bg-navy-900 text-white shadow-executive-lg lg:-translate-y-2'
                      : 'border-parchment-300 bg-white text-navy-900 hover:shadow-executive'
                  }`}
                >
                  {tier.featured && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gold-gradient px-3.5 py-1 text-[10px] font-bold uppercase tracking-widest text-navy-950 shadow-brass">
                      Most Popular
                    </span>
                  )}
                  <h3 className="font-serif text-2xl font-semibold">{tier.name}</h3>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      tier.featured ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {tier.desc}
                  </p>
                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="font-serif text-4xl font-bold">{tier.price}</span>
                    <span
                      className={`text-sm ${
                        tier.featured ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {tier.period}
                    </span>
                  </div>
                  <ul className="mt-6 flex-1 space-y-3 text-sm">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            tier.featured ? 'text-brass-300' : 'text-emerald-600'
                          }`}
                        />
                        <span className={tier.featured ? 'text-slate-200' : 'text-slate-700'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={tier.to}
                    className={`mt-8 w-full ${tier.featured ? 'btn-brass' : 'btn-primary'}`}
                  >
                    {tier.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* =========================== FINAL CTA =========================== */}
      <section className="pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-navy-radial px-6 py-14 text-center text-white shadow-executive-lg sm:px-12 lg:py-16">
              <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-brass-500/20 blur-3xl" />
              <h2 className="relative font-serif text-3xl font-semibold sm:text-4xl lg:text-5xl">
                Ready to Accelerate Every Legal Sign-Off?
              </h2>
              <p className="relative mx-auto mt-4 max-w-xl text-sm text-slate-300 sm:text-base">
                Upload your first PDF or TXT contract right now and explore the complete AI risk
                intelligence workflow.
              </p>
              <div className="relative mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link to="/upload" className="btn-brass !px-7 !py-3.5">
                  <FileUp className="h-4 w-4" />
                  Upload Contract Now
                </Link>
                <Link to="/api-status" className="btn-ghost-light !px-6 !py-3.5">
                  Inspect Live API Console
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </PageTransition>
  );
}

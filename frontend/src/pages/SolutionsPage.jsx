import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Building,
  FileCheck2,
  FileSignature,
  Home,
  Landmark,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PageTransition, Reveal, SectionHeading } from '../components/ui/MotionPrimitives';

const USE_CASES = [
  {
    icon: Lock,
    title: 'Non-Disclosure Agreements (NDAs)',
    riskFocus: 'Overbroad definitions, indefinite survival periods, missing carve-outs',
    turnaround: '< 30 seconds',
    desc: 'Instant verification of mutual confidentiality terms, permitted disclosures, and injunctive relief remedies under Indian law.',
  },
  {
    icon: Briefcase,
    title: 'Master Services & SaaS Agreements',
    riskFocus: 'Uncapped liability, IP ownership creep, SLA penalty asymmetry',
    turnaround: '< 60 seconds',
    desc: 'Detect one-sided indemnity obligations, payment milestones, auto-renewal traps, and governing law disputes before signing.',
  },
  {
    icon: Users,
    title: 'Employment & Executive Contracts',
    riskFocus: 'Non-compete enforceability (Sec. 27), ESOP vesting, IP assignment',
    turnaround: '< 45 seconds',
    desc: 'Evaluate restraint-of-trade clauses against Section 27 of the Indian Contract Act alongside notice periods and severance fairness.',
  },
  {
    icon: Home,
    title: 'Commercial Lease & Real Estate Deeds',
    riskFocus: 'Lock-in clauses, escalation caps, force majeure gaps',
    turnaround: '< 60 seconds',
    desc: 'Surface hidden maintenance liabilities, deposit refund conditions, and unilateral eviction language in property agreements.',
  },
  {
    icon: FileSignature,
    title: 'Vendor & Procurement Contracts',
    riskFocus: 'Delivery breach remedies, sub-contracting, audit rights',
    turnaround: '< 45 seconds',
    desc: 'Standardize procurement review cycles and ensure balanced warranties and termination-for-convenience terms across vendors.',
  },
  {
    icon: Landmark,
    title: 'Shareholder & Investment Terms',
    riskFocus: 'Liquidation preference, anti-dilution, drag-along thresholds',
    turnaround: '< 90 seconds',
    desc: 'Give founders and legal teams rapid clarity on governance rights, reserved matters, and exit waterfalls.',
  },
];

const SECTORS = [
  {
    icon: Building,
    title: 'Corporate Legal Teams',
    points: [
      'Centralized vault of every signed and pending agreement',
      'Instant first-pass risk triage for business stakeholders',
      'Consistent playbook enforcement across departments',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Law Firms & Advocates',
    points: [
      'Accelerate due diligence rooms and M&A reviews',
      'Printable client-ready summary & risk briefs',
      'More focus on negotiation strategy over manual reading',
    ],
  },
  {
    icon: FileCheck2,
    title: 'High-Growth Startups',
    points: [
      'Close enterprise deals faster without legal bottlenecks',
      'Catch costly clauses in investor & vendor paper early',
      'Executive-friendly explanations with zero legal jargon',
    ],
  },
];

export default function SolutionsPage() {
  return (
    <PageTransition>
      {/* Header Banner */}
      <section className="bg-navy-radial py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            dark
            eyebrow="Enterprise Solutions"
            title="Tailored Legal Intelligence for Every Agreement Type"
            description="From routine NDAs to complex commercial MSAs, VakeelAI adapts its clause classification and risk modeling to Indian business law."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/upload" className="btn-brass">
              Try with Your Contract
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/contact" className="btn-ghost-light">
              Schedule Executive Briefing
            </Link>
          </div>
        </div>
      </section>

      {/* Use Case Grid */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {USE_CASES.map((uc, idx) => {
              const Icon = uc.icon;
              return (
                <Reveal key={uc.title} delay={idx * 0.06}>
                  <div className="card-executive-hover flex h-full flex-col p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-brass-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        {uc.turnaround}
                      </span>
                    </div>
                    <h3 className="mt-5 font-serif text-2xl font-semibold text-navy-950">
                      {uc.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{uc.desc}</p>
                    <div className="mt-5 rounded-xl border border-parchment-200 bg-parchment-50 p-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-brass-700">
                        Primary Risk Checks
                      </p>
                      <p className="mt-1 text-xs font-medium text-navy-900">{uc.riskFocus}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Teams We Serve */}
      <section className="border-t border-parchment-300 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow="Who We Serve"
            title="Built for Teams That Move Deals Forward"
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {SECTORS.map((sec, idx) => {
              const Icon = sec.icon;
              return (
                <Reveal key={sec.title} delay={idx * 0.1}>
                  <div className="h-full rounded-2xl border border-parchment-300 bg-parchment-50 p-7">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brass-100 text-brass-700">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 font-serif text-2xl font-semibold text-navy-950">
                      {sec.title}
                    </h3>
                    <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                      {sec.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brass-500" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

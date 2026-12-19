import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { PageTransition, Reveal, SectionHeading } from '../components/ui/MotionPrimitives';
import { useToast } from '../components/ui/Toast';

const FAQS = [
  {
    q: 'What file formats does VakeelAI support?',
    a: 'Our ingestion API accepts .pdf and .txt contract documents up to 10 MB per file. Full text, page count, and word counts are extracted automatically on upload.',
  },
  {
    q: 'Is VakeelAI tailored to Indian contract law?',
    a: 'Yes. Every analysis prompt is structured around Indian Contract Law principles, flagging non-standard clauses, unilateral risk allocation, arbitration nuances, and remediation recommendations.',
  },
  {
    q: 'Can I re-analyze a contract later or review past reports?',
    a: 'Yes. Every contract and every analysis result is persisted in MongoDB. You can inspect complete analysis history for any contract from its detail page.',
  },
  {
    q: 'Does VakeelAI replace a licensed advocate?',
    a: 'No. VakeelAI is designed to accelerate first-pass review and highlight potential exposure so your legal counsel can focus on high-judgment negotiation and final sign-off.',
  },
];

export default function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    volume: '50-250 contracts / month',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Required Fields', 'Please enter your name and work email.');
      return;
    }
    setSubmitted(true);
    toast.success('Inquiry Received', 'Our enterprise legal team will respond within 1 business day.');
  };

  return (
    <PageTransition>
      <section className="bg-navy-radial py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            dark
            eyebrow="Contact Enterprise"
            title="Speak with Our Legal AI Specialists"
            description="Request a tailored walkthrough, discuss private deployment options, or explore custom playbooks for your legal team."
          />
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Contact Info */}
            <div className="space-y-6 lg:col-span-5">
              <Reveal>
                <div className="card-executive p-7">
                  <h3 className="font-serif text-2xl font-semibold text-navy-950">
                    Corporate Headquarters
                  </h3>
                  <ul className="mt-5 space-y-4 text-sm text-slate-600">
                    <li className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brass-100 text-brass-700">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-navy-900">New Delhi Office</p>
                        <p>Suite 1402, Statesman House, Connaught Place, New Delhi — 110001</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brass-100 text-brass-700">
                        <Mail className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-navy-900">Enterprise Sales</p>
                        <p>enterprise@vakeelai.in</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brass-100 text-brass-700">
                        <Phone className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-navy-900">Direct Desk</p>
                        <p>+91 11 4082 7200</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brass-100 text-brass-700">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-navy-900">Business Hours</p>
                        <p>Mon – Fri, 9:30 AM – 6:30 PM IST</p>
                      </div>
                    </li>
                  </ul>
                </div>
              </Reveal>

              {/* FAQs */}
              <Reveal delay={0.1}>
                <div className="card-executive p-7">
                  <h3 className="font-serif text-2xl font-semibold text-navy-950">
                    Frequently Asked Questions
                  </h3>
                  <div className="mt-4 divide-y divide-parchment-200">
                    {FAQS.map((faq, idx) => (
                      <div key={faq.q} className="py-3.5">
                        <button
                          type="button"
                          onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                          className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold text-navy-900"
                        >
                          <span>{faq.q}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-brass-600 transition-transform ${
                              openFaq === idx ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {openFaq === idx && (
                            <motion.p
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden pt-2 text-xs leading-relaxed text-slate-600"
                            >
                              {faq.a}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Form */}
            <div className="lg:col-span-7">
              <Reveal delay={0.08}>
                <div className="card-executive p-8 sm:p-10">
                  {submitted ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="py-12 text-center"
                    >
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                        <CheckCircle2 className="h-8 w-8" />
                      </div>
                      <h3 className="mt-5 font-serif text-3xl font-semibold text-navy-950">
                        Thank You, {form.name}
                      </h3>
                      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                        We received your enterprise inquiry for{' '}
                        <span className="font-semibold text-navy-900">
                          {form.company || 'your team'}
                        </span>
                        . A solutions architect will reach out to {form.email} shortly.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setForm({
                            name: '',
                            email: '',
                            company: '',
                            volume: '50-250 contracts / month',
                            message: '',
                          });
                        }}
                        className="btn-secondary mt-7"
                      >
                        Send Another Inquiry
                      </button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div>
                        <h3 className="font-serif text-3xl font-semibold text-navy-950">
                          Request an Enterprise Demo
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          Fill in your details and we will tailor a live session around your contract workflow.
                        </p>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                            Full Name *
                          </label>
                          <input
                            type="text"
                            required
                            className="input-executive"
                            placeholder="Adv. Priya Sharma"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                            Work Email *
                          </label>
                          <input
                            type="email"
                            required
                            className="input-executive"
                            placeholder="priya@lawfirm.in"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                            Organization / Firm
                          </label>
                          <input
                            type="text"
                            className="input-executive"
                            placeholder="Sharma Legal Associates"
                            value={form.company}
                            onChange={(e) => setForm({ ...form, company: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                            Monthly Contract Volume
                          </label>
                          <select
                            className="input-executive"
                            value={form.volume}
                            onChange={(e) => setForm({ ...form, volume: e.target.value })}
                          >
                            <option>Under 50 contracts / month</option>
                            <option>50-250 contracts / month</option>
                            <option>250-1,000 contracts / month</option>
                            <option>1,000+ contracts / month</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                          How can we help?
                        </label>
                        <textarea
                          rows={4}
                          className="input-executive resize-none"
                          placeholder="Tell us about your contract types, compliance needs, or integration goals..."
                          value={form.message}
                          onChange={(e) => setForm({ ...form, message: e.target.value })}
                        />
                      </div>

                      <button type="submit" className="btn-brass w-full !py-3.5">
                        <Send className="h-4 w-4" />
                        Submit Enterprise Request
                      </button>
                    </form>
                  )}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

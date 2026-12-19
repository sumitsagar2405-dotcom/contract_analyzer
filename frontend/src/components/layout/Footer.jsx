import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone, Scale, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="no-print border-t border-white/10 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-gradient text-navy-950 shadow-brass">
                <Scale className="h-5 w-5" />
              </div>
              <div>
                <span className="font-serif text-2xl font-bold text-white">
                  Vakeel<span className="text-brass-400">AI</span>
                </span>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Contract Intelligence
                </p>
              </div>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Enterprise-grade AI contract review built specifically for Indian Contract Law.
              Detect risks, simplify dense legal language, and accelerate executive sign-offs.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-brass-400/25 bg-brass-500/10 px-3 py-1.5 text-xs font-medium text-brass-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Powered by FastAPI, MongoDB &amp; Gemini
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-brass-300">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Executive Dashboard', to: '/dashboard' },
                { label: 'Upload & Analyze', to: '/upload' },
                { label: 'Contract Vault', to: '/contracts' },
                { label: 'Risk Intelligence Hub', to: '/analyses' },
                { label: 'Live API Console', to: '/api-status' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex items-center gap-1 text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3 w-3 opacity-50" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Solutions */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-brass-300">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Legal Solutions', to: '/solutions' },
                { label: 'NDA & MSA Review', to: '/solutions' },
                { label: 'Employment Agreements', to: '/solutions' },
                { label: 'Request Enterprise Demo', to: '/contact' },
              ].map((link, idx) => (
                <li key={idx}>
                  <Link
                    to={link.to}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-brass-300">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brass-400" />
                <span>Suite 1402, Connaught Place, New Delhi — 110001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-brass-400" />
                <span>enterprise@vakeelai.in</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-brass-400" />
                <span>+91 11 4082 7200</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} VakeelAI Legal Technologies Pvt. Ltd. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Disclaimer: AI contract analysis assists legal review and does not constitute formal legal counsel.
          </p>
        </div>
      </div>
    </footer>
  );
}

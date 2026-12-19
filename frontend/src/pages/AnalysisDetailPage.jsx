import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  Code2,
  Download,
  Loader2,
  Printer,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { PageTransition } from '../components/ui/MotionPrimitives';
import { getRiskMeta, RiskBadge } from '../components/ui/Badges';
import { formatDateTime, vakeelApi } from '../services/api';
import { useToast } from '../components/ui/Toast';

const RISK_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

export default function AnalysisDetailPage() {
  const { id } = useParams();
  const toast = useToast();

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('risks'); // risks | clauses | actions | raw
  const [clauseFilter, setClauseFilter] = useState('all'); // all | standard | non_standard
  const [checkedActions, setCheckedActions] = useState({});

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await vakeelApi.getAnalysis(id);
        setAnalysis(res.analysis);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleExportJson = () => {
    if (!analysis) return;
    const blob = new Blob([JSON.stringify(analysis.raw || analysis, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vakeelai-analysis-${id.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report Exported', 'Analysis JSON downloaded.');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-brass-600" />
        <p className="mt-3 text-sm text-slate-600">Loading AI Legal Report...</p>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <PageTransition className="py-16">
        <div className="mx-auto max-w-xl px-4 text-center">
          <div className="card-executive p-10">
            <AlertTriangle className="mx-auto h-10 w-10 text-rose-500" />
            <h1 className="mt-4 font-serif text-3xl font-semibold text-navy-950">
              Analysis Not Found
            </h1>
            <p className="mt-2 text-sm text-slate-600">{error}</p>
            <Link to="/analyses" className="btn-primary mt-6">
              <ArrowLeft className="h-4 w-4" /> Back to Analyses
            </Link>
          </div>
        </div>
      </PageTransition>
    );
  }

  const riskMeta = getRiskMeta(analysis.overall_risk_level);
  const sortedRisks = [...analysis.risk_flags].sort(
    (a, b) => (RISK_ORDER[a.risk_level] ?? 9) - (RISK_ORDER[b.risk_level] ?? 9)
  );
  const visibleClauses = analysis.key_clauses.filter((c) => {
    if (clauseFilter === 'standard') return c.is_standard;
    if (clauseFilter === 'non_standard') return !c.is_standard;
    return true;
  });

  const riskScorePct =
    analysis.overall_risk_level === 'critical'
      ? 92
      : analysis.overall_risk_level === 'high'
        ? 72
        : analysis.overall_risk_level === 'medium'
          ? 48
          : 20;

  return (
    <PageTransition className="py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/analyses"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-navy-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Risk Intelligence Hub
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="btn-secondary !py-2 !px-3.5 !text-xs"
            >
              <Download className="h-3.5 w-3.5" /> Export JSON
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary !py-2 !px-3.5 !text-xs"
            >
              <Printer className="h-3.5 w-3.5" /> Print Brief
            </button>
          </div>
        </div>

        {/* Executive Report Header */}
        <div className="card-executive mt-4 overflow-hidden">
          <div className="bg-navy-radial px-6 py-8 text-white sm:px-8">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full border border-brass-400/30 bg-brass-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brass-300">
                    {analysis.contract_type}
                  </span>
                  <RiskBadge level={analysis.overall_risk_level} />
                </div>
                <h1 className="mt-4 font-serif text-3xl font-semibold sm:text-4xl">
                  Executive Legal Analysis Brief
                </h1>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
                  {analysis.summary}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                  <span className="font-mono">Report ID: {analysis.id || id}</span>
                  <span>Generated {formatDateTime(analysis.analysis_date)}</span>
                  {analysis.contract_id && (
                    <Link
                      to={`/contracts/${analysis.contract_id}`}
                      className="text-brass-300 underline decoration-brass-400/50 underline-offset-4 hover:text-brass-200"
                    >
                      View Source Contract
                    </Link>
                  )}
                </div>
              </div>

              {/* Risk Meter */}
              <div className="lg:col-span-4">
                <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-300">
                    Overall Risk Exposure
                  </p>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="font-serif text-3xl font-bold text-white">
                      {riskMeta.short}
                    </span>
                    <span className="font-mono text-sm font-bold text-brass-300">
                      {riskScorePct}/100
                    </span>
                  </div>
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${riskScorePct}%` }}
                      transition={{ duration: 0.85, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: riskMeta.hex }}
                    />
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center text-xs">
                    <div>
                      <p className="font-bold text-white">{analysis.risk_flags.length}</p>
                      <p className="text-[10px] text-slate-400">Risk Flags</p>
                    </div>
                    <div>
                      <p className="font-bold text-white">{analysis.key_clauses.length}</p>
                      <p className="text-[10px] text-slate-400">Clauses</p>
                    </div>
                    <div>
                      <p className="font-bold text-white">{analysis.recommendations.length}</p>
                      <p className="text-[10px] text-slate-400">Actions</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="no-print mt-8 flex flex-wrap gap-2 border-b border-parchment-300">
          {[
            { id: 'risks', label: `Risk Flags (${sortedRisks.length})`, icon: ShieldAlert },
            { id: 'clauses', label: `Key Clauses (${analysis.key_clauses.length})`, icon: BookOpenCheck },
            { id: 'actions', label: `Recommendations (${analysis.recommendations.length})`, icon: Sparkles },
            { id: 'raw', label: 'Raw JSON', icon: Code2 },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-colors ${
                  active ? 'text-navy-950' : 'text-slate-500 hover:text-navy-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
                {active && (
                  <motion.span
                    layoutId="analysis-detail-tab"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-brass-500"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Panels */}
        <div className="mt-6">
          {tab === 'risks' && (
            <div className="space-y-4">
              {sortedRisks.length === 0 ? (
                <div className="card-executive p-10 text-center text-sm text-slate-500">
                  No risk flags were returned for this report.
                </div>
              ) : (
                sortedRisks.map((r, idx) => {
                  const meta = getRiskMeta(r.risk_level);
                  return (
                    <div
                      key={idx}
                      className="card-executive overflow-hidden border-l-4 p-6"
                      style={{ borderLeftColor: meta.hex }}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-navy-950">
                            {r.risk_title}
                          </h3>
                          {r.clause_reference && (
                            <p className="mt-1 font-mono text-[11px] font-medium text-slate-500">
                              Reference: {r.clause_reference}
                            </p>
                          )}
                        </div>
                        <RiskBadge level={r.risk_level} />
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-slate-700">{r.description}</p>
                      {r.recommendation && (
                        <div className="mt-4 rounded-xl border border-brass-200 bg-brass-50/70 p-4">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-brass-700">
                            Recommended Action
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-navy-900">
                            {r.recommendation}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'clauses' && (
            <div>
              <div className="mb-4 flex flex-wrap gap-2">
                {[
                  { id: 'all', label: `All (${analysis.key_clauses.length})` },
                  {
                    id: 'standard',
                    label: `Standard (${analysis.key_clauses.filter((c) => c.is_standard).length})`,
                  },
                  {
                    id: 'non_standard',
                    label: `Non-Standard (${analysis.key_clauses.filter((c) => !c.is_standard).length})`,
                  },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setClauseFilter(f.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      clauseFilter === f.id
                        ? 'bg-navy-900 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-parchment-300'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="space-y-4">
                {visibleClauses.length === 0 ? (
                  <div className="card-executive p-10 text-center text-sm text-slate-500">
                    No clauses match this filter.
                  </div>
                ) : (
                  visibleClauses.map((c, idx) => (
                    <div key={idx} className="card-executive p-6">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="font-serif text-xl font-semibold text-navy-950">
                          {c.clause_title}
                        </h3>
                        <span
                          className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                            c.is_standard
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                              : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                          }`}
                        >
                          {c.is_standard ? 'Market Standard' : 'Non-Standard Clause'}
                        </span>
                      </div>
                      {c.clause_text && (
                        <blockquote className="mt-3 rounded-xl border border-parchment-200 bg-parchment-50 p-4 font-serif text-sm italic leading-relaxed text-navy-900">
                          “{c.clause_text}”
                        </blockquote>
                      )}
                      {c.explanation && (
                        <p className="mt-3 text-sm leading-relaxed text-slate-600">
                          <strong className="text-navy-900">Plain-English Meaning:</strong>{' '}
                          {c.explanation}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'actions' && (
            <div className="card-executive p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-navy-950">
                Strategic Negotiation Checklist
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Track recommended revisions as your legal team redlines the agreement.
              </p>
              {analysis.recommendations.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  No additional recommendations listed.
                </p>
              ) : (
                <ul className="mt-6 space-y-3">
                  {analysis.recommendations.map((rec, idx) => {
                    const checked = Boolean(checkedActions[idx]);
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() =>
                            setCheckedActions((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-all ${
                            checked
                              ? 'border-emerald-200 bg-emerald-50/60'
                              : 'border-parchment-200 bg-parchment-50/60 hover:border-brass-300'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${
                              checked
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-parchment-300 bg-white text-navy-900'
                            }`}
                          >
                            {checked ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                          </span>
                          <span
                            className={`text-sm leading-relaxed ${
                              checked ? 'text-emerald-900 line-through' : 'text-navy-900'
                            }`}
                          >
                            {rec}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {tab === 'raw' && (
            <div className="card-executive overflow-hidden">
              <div className="bg-navy-950 px-5 py-3 font-mono text-xs text-slate-300">
                GET /analysis/{id}
              </div>
              <pre className="max-h-[560px] overflow-auto bg-navy-900 p-5 font-mono text-xs leading-relaxed text-emerald-200">
                {JSON.stringify(analysis.raw || analysis, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}

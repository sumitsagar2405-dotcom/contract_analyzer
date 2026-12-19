import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  FileSearch,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PageTransition } from '../components/ui/MotionPrimitives';
import { RiskBadge } from '../components/ui/Badges';
import { formatDate, shortId, vakeelApi } from '../services/api';

export default function AnalysesPage() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await vakeelApi.listAnalyses();
      setAnalyses(res.analyses);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(() => {
    const map = { all: analyses.length, low: 0, medium: 0, high: 0, critical: 0 };
    analyses.forEach((a) => {
      map[a.overall_risk_level] = (map[a.overall_risk_level] || 0) + 1;
    });
    return map;
  }, [analyses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return analyses.filter((a) => {
      if (riskFilter !== 'all' && a.overall_risk_level !== riskFilter) return false;
      if (!q) return true;
      return (
        a.contract_type.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q)
      );
    });
  }, [analyses, search, riskFilter]);

  return (
    <PageTransition className="py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-semibold text-brass-700">GET /analysis/</span>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-navy-950 sm:text-4xl">
              Risk Intelligence Hub
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review every AI-generated legal report, filter by risk severity, and drill into flagged clauses.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={load} className="btn-secondary !py-2.5">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link to="/contracts" className="btn-brass !py-2.5">
              <Sparkles className="h-4 w-4" />
              Analyze a Contract
            </Link>
          </div>
        </div>

        {/* Severity Filter Cards */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {[
            { id: 'all', label: 'All Reports', accent: 'border-navy-900 text-navy-950' },
            { id: 'low', label: 'Low Risk', accent: 'border-emerald-500 text-emerald-700' },
            { id: 'medium', label: 'Medium Risk', accent: 'border-amber-500 text-amber-700' },
            { id: 'high', label: 'High Risk', accent: 'border-orange-500 text-orange-700' },
            { id: 'critical', label: 'Critical', accent: 'border-rose-600 text-rose-700' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRiskFilter(item.id)}
              className={`rounded-2xl border bg-white p-4 text-left transition-all ${
                riskFilter === item.id
                  ? `border-l-4 shadow-executive ${item.accent}`
                  : 'border-parchment-300 hover:border-brass-300'
              }`}
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {item.label}
              </p>
              <p className="mt-1 font-serif text-3xl font-bold text-navy-950">
                {counts[item.id] ?? 0}
              </p>
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="card-executive mt-6 p-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search contract type, summary, or analysis ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-executive pl-10"
            />
          </div>
        </div>

        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-bold">Could not load analyses from GET /analysis/</p>
              <p className="mt-0.5 text-xs">{error}</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card-executive h-56 animate-pulse bg-white p-6" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card-executive mt-8 p-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brass-50 text-brass-600">
              {analyses.length === 0 ? (
                <ShieldCheck className="h-7 w-7" />
              ) : (
                <FileSearch className="h-7 w-7" />
              )}
            </div>
            <h2 className="mt-4 font-serif text-2xl font-semibold text-navy-950">
              {analyses.length === 0 ? 'No AI Analysis Reports Yet' : 'No Reports Match Filters'}
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
              {analyses.length === 0
                ? 'Open any contract in the vault and click "Analyze" to generate your first structured legal report.'
                : 'Try clearing your search term or selecting "All Reports".'}
            </p>
            <Link to="/contracts" className="btn-brass mt-6">
              Go to Contract Vault <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((a) => (
              <Link
                key={a.id}
                to={`/analyses/${a.id}`}
                className="card-executive-hover flex flex-col p-6"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-lg bg-navy-900/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-navy-800">
                    {a.contract_type}
                  </span>
                  <RiskBadge level={a.overall_risk_level} compact />
                </div>

                <p className="mt-4 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-700">
                  {a.summary}
                </p>

                <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl bg-parchment-50 p-3 text-center text-xs">
                  <div>
                    <p className="font-bold text-navy-950">{a.key_clauses.length}</p>
                    <p className="text-[10px] text-slate-500">Clauses</p>
                  </div>
                  <div>
                    <p className="font-bold text-navy-950">{a.risk_flags.length}</p>
                    <p className="text-[10px] text-slate-500">Risks</p>
                  </div>
                  <div>
                    <p className="font-bold text-navy-950">{a.recommendations.length}</p>
                    <p className="text-[10px] text-slate-500">Actions</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-parchment-200 pt-3 text-xs">
                  <span className="font-mono text-slate-400">
                    {shortId(a.id)} • {formatDate(a.analysis_date)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-brass-700">
                    Inspect <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Code2,
  Copy,
  FileText,
  History,
  Loader2,
  Search,
  Sparkles,
} from 'lucide-react';
import { PageTransition } from '../components/ui/MotionPrimitives';
import { FileTypeBadge, RiskBadge, StatusBadge } from '../components/ui/Badges';
import { formatDateTime, vakeelApi } from '../services/api';
import { useToast } from '../components/ui/Toast';

export default function ContractDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [contract, setContract] = useState(null);
  const [rawContract, setRawContract] = useState(null);
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('text'); // text | history | raw
  const [textQuery, setTextQuery] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cRes, aRes] = await Promise.allSettled([
        vakeelApi.getContract(id),
        vakeelApi.getAnalysesForContract(id),
      ]);

      if (cRes.status === 'fulfilled') {
        setContract(cRes.value.contract);
        setRawContract(cRes.value.raw);
      } else {
        setError(cRes.reason?.message || 'Unable to load contract.');
      }

      if (aRes.status === 'fulfilled') {
        setAnalyses(aRes.value.analyses);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setAnalysisError(null);
    try {
      const res = await vakeelApi.analyzeContract(id);
      toast.success('AI Analysis Complete', res.message);
      if (res.id) {
        navigate(`/analyses/${res.id}`);
      } else {
        await loadAll();
      }
    } catch (err) {
      setAnalysisError(err.message);
      toast.error('Analysis Failed', err.message);
      await loadAll();
    } finally {
      setAnalyzing(false);
    }
  };

  const copyText = (value, key) => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    toast.info('Copied to clipboard');
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const lines = useMemo(() => {
    if (!contract?.text_content) return [];
    const all = contract.text_content.split('\n');
    if (!textQuery.trim()) return all.map((text, idx) => ({ line: idx + 1, text }));
    const q = textQuery.trim().toLowerCase();
    return all
      .map((text, idx) => ({ line: idx + 1, text }))
      .filter((item) => item.text.toLowerCase().includes(q));
  }, [contract, textQuery]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-brass-600" />
        <p className="mt-3 text-sm font-medium text-slate-600">Loading contract from vault...</p>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <PageTransition className="py-16">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <div className="card-executive p-10">
            <AlertTriangle className="mx-auto h-10 w-10 text-rose-500" />
            <h1 className="mt-4 font-serif text-3xl font-semibold text-navy-950">
              Contract Not Found
            </h1>
            <p className="mt-2 text-sm text-slate-600">{error}</p>
            <Link to="/contracts" className="btn-primary mt-6">
              <ArrowLeft className="h-4 w-4" /> Back to Contract Vault
            </Link>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Back Breadcrumb */}
        <Link
          to="/contracts"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 transition-colors hover:text-navy-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Vault
        </Link>

        {/* Header Card */}
        <div className="card-executive mt-4 overflow-hidden">
          <div className="bg-navy-radial px-6 py-7 text-white sm:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <FileTypeBadge filename={contract.original_name} />
                  <StatusBadge status={contract.status} />
                  <span className="font-mono text-[11px] text-slate-300">
                    GET /contracts/{id.slice(0, 8)}…
                  </span>
                </div>
                <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                  {contract.original_name}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                  <button
                    type="button"
                    onClick={() => copyText(contract.id, 'id')}
                    className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 font-mono hover:bg-white/20"
                  >
                    {copiedKey === 'id' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    ID: {contract.id}
                  </button>
                  <span>Uploaded {formatDateTime(contract.upload_date)}</span>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="btn-brass !px-6 !py-3"
                >
                  {analyzing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {analyzing ? 'Analyzing Contract...' : 'Run AI Analysis'}
                </button>
              </div>
            </div>
          </div>

          {/* Metrics Strip */}
          <div className="grid grid-cols-2 divide-y divide-parchment-200 border-t border-parchment-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {[
              { label: 'Word Count', value: contract.word_count.toLocaleString('en-IN') },
              { label: 'Line/Page Metric', value: contract.page_count.toLocaleString('en-IN') },
              { label: 'Analyses Run', value: analyses.length },
              {
                label: 'Characters',
                value: contract.text_content.length.toLocaleString('en-IN'),
              },
            ].map((m) => (
              <div key={m.label} className="px-6 py-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {m.label}
                </p>
                <p className="mt-1 font-serif text-2xl font-bold text-navy-950">{m.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Analysis Error Callout */}
        {analysisError && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-bold">POST /analysis/analysis/{id} returned an error</p>
              <p className="mt-1 text-xs leading-relaxed text-rose-700">{analysisError}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-parchment-300">
          {[
            { id: 'text', label: 'Extracted Document Text', icon: FileText },
            { id: 'history', label: `Analysis History (${analyses.length})`, icon: History },
            { id: 'raw', label: 'API Payload (JSON)', icon: Code2 },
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
                    layoutId="contract-detail-tab"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-brass-500"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="mt-6">
          {tab === 'text' && (
            <div className="card-executive overflow-hidden">
              <div className="flex flex-col justify-between gap-3 border-b border-parchment-200 bg-parchment-50 px-5 py-3.5 sm:flex-row sm:items-center">
                <div className="relative flex-1 sm:max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search inside extracted text..."
                    value={textQuery}
                    onChange={(e) => setTextQuery(e.target.value)}
                    className="input-executive !py-2 pl-9 !text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => copyText(contract.text_content, 'text')}
                  className="btn-secondary !py-2 !px-3.5 !text-xs"
                >
                  {copiedKey === 'text' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy Full Text
                </button>
              </div>
              <div className="max-h-[600px] overflow-auto bg-white p-5 font-mono text-xs leading-relaxed">
                {lines.length === 0 ? (
                  <p className="py-10 text-center font-sans text-sm text-slate-400">
                    {contract.text_content
                      ? 'No lines match your search.'
                      : 'No text content extracted for this document.'}
                  </p>
                ) : (
                  lines.map((l) => (
                    <div
                      key={l.line}
                      className="flex gap-4 rounded px-2 py-0.5 hover:bg-parchment-50"
                    >
                      <span className="w-10 shrink-0 select-none text-right text-slate-300">
                        {l.line}
                      </span>
                      <span className="whitespace-pre-wrap break-words text-navy-900">
                        {l.text || ' '}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'history' && (
            <div>
              {analyses.length === 0 ? (
                <div className="card-executive p-12 text-center">
                  <Sparkles className="mx-auto h-9 w-9 text-brass-400" />
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-navy-950">
                    No Analyses Yet for This Contract
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Trigger an AI evaluation using Gemini to generate risk flags and clause explanations.
                  </p>
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={analyzing}
                    className="btn-brass mt-6"
                  >
                    <Sparkles className="h-4 w-4" />
                    Run First AI Analysis
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {analyses.map((a) => (
                    <Link
                      key={a.id}
                      to={`/analyses/${a.id}`}
                      className="card-executive-hover flex flex-col p-6"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-serif text-xl font-semibold text-navy-950">
                          {a.contract_type}
                        </span>
                        <RiskBadge level={a.overall_risk_level} compact />
                      </div>
                      <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-slate-600">
                        {a.summary}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-parchment-200 pt-3 text-xs text-slate-500">
                        <span>
                          {a.key_clauses.length} clauses • {a.risk_flags.length} risks
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-brass-700">
                          Open Report <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'raw' && (
            <div className="card-executive overflow-hidden">
              <div className="flex items-center justify-between border-b border-parchment-200 bg-navy-950 px-5 py-3 text-xs text-slate-300">
                <span className="font-mono">GET /contracts/{contract.id}</span>
                <button
                  type="button"
                  onClick={() => copyText(JSON.stringify(rawContract, null, 2), 'json')}
                  className="inline-flex items-center gap-1.5 rounded bg-white/10 px-2.5 py-1 hover:bg-white/20"
                >
                  <Copy className="h-3 w-3" /> Copy JSON
                </button>
              </div>
              <pre className="max-h-[540px] overflow-auto bg-navy-900 p-5 font-mono text-xs leading-relaxed text-emerald-200">
                {JSON.stringify(rawContract, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}

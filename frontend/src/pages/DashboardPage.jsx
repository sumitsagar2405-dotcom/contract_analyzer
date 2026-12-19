import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  FileText,
  FileUp,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AnimatedCounter, PageTransition, Reveal } from '../components/ui/MotionPrimitives';
import { FileTypeBadge, RiskBadge, StatusBadge } from '../components/ui/Badges';
import { formatDate, shortId, vakeelApi } from '../services/api';
import { useToast } from '../components/ui/Toast';

const RISK_COLORS = {
  low: '#059669',
  medium: '#D97706',
  high: '#EA580C',
  critical: '#DC2626',
};

export default function DashboardPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [contracts, setContracts] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [apiInfo, setApiInfo] = useState(null);
  const [analyzingId, setAnalyzingId] = useState(null);

  const loadData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const [rootRes, contractsRes, analysesRes] = await Promise.allSettled([
        vakeelApi.getRoot(),
        vakeelApi.listContracts(),
        vakeelApi.listAnalyses(),
      ]);

      if (rootRes.status === 'fulfilled') setApiInfo(rootRes.value.data);
      if (contractsRes.status === 'fulfilled') setContracts(contractsRes.value.contracts);
      if (analysesRes.status === 'fulfilled') setAnalyses(analysesRes.value.analyses);

      if (
        rootRes.status === 'rejected' &&
        contractsRes.status === 'rejected' &&
        analysesRes.status === 'rejected'
      ) {
        setError(
          contractsRes.reason?.message ||
            'Cannot connect to VakeelAI backend. Ensure FastAPI is running on port 8000.'
        );
      } else if (isManual) {
        toast.success('Workspace Refreshed', 'Live metrics synced with MongoDB.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(() => {
    const totalWords = contracts.reduce((acc, c) => acc + (c.word_count || 0), 0);
    const totalPages = contracts.reduce((acc, c) => acc + (c.page_count || 0), 0);
    const riskCounts = { low: 0, medium: 0, high: 0, critical: 0 };
    const statusCounts = { uploaded: 0, in_progress: 0, completed: 0, failed: 0 };

    analyses.forEach((a) => {
      riskCounts[a.overall_risk_level] = (riskCounts[a.overall_risk_level] || 0) + 1;
    });
    contracts.forEach((c) => {
      statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
    });

    const riskData = [
      { name: 'Low', key: 'low', value: riskCounts.low, color: RISK_COLORS.low },
      { name: 'Medium', key: 'medium', value: riskCounts.medium, color: RISK_COLORS.medium },
      { name: 'High', key: 'high', value: riskCounts.high, color: RISK_COLORS.high },
      { name: 'Critical', key: 'critical', value: riskCounts.critical, color: RISK_COLORS.critical },
    ].filter((d) => d.value > 0);

    const statusData = [
      { name: 'Uploaded', count: statusCounts.uploaded },
      { name: 'Analyzing', count: statusCounts.in_progress },
      { name: 'Analyzed', count: statusCounts.completed },
      { name: 'Failed', count: statusCounts.failed },
    ];

    return {
      totalWords,
      totalPages,
      elevatedRisks: riskCounts.high + riskCounts.critical,
      riskData,
      statusData,
    };
  }, [contracts, analyses]);

  const handleAnalyze = async (contract) => {
    if (!contract.id) return;
    setAnalyzingId(contract.id);
    try {
      const res = await vakeelApi.analyzeContract(contract.id);
      toast.success('Analysis Complete', res.message);
      if (res.id) {
        navigate(`/analyses/${res.id}`);
      } else {
        await loadData();
      }
    } catch (err) {
      toast.error('Analysis Failed', err.message);
      await loadData();
    } finally {
      setAnalyzingId(null);
    }
  };

  return (
    <PageTransition className="py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brass-600">
              Executive Workspace
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-navy-950 sm:text-4xl">
              Contract Intelligence Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Real-time overview of uploaded agreements, AI legal evaluations, and risk exposure.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={refreshing}
              className="btn-secondary !py-2.5"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link to="/upload" className="btn-brass !py-2.5">
              <FileUp className="h-4 w-4" />
              Upload Contract
            </Link>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-900 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <p className="text-sm font-bold">Backend Connection Issue</p>
                <p className="mt-0.5 text-xs text-rose-700">{error}</p>
              </div>
            </div>
            <Link
              to="/api-status"
              className="shrink-0 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Open API Console
            </Link>
          </div>
        )}

        {/* KPI Cards */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'Total Contracts',
              value: contracts.length,
              sub: `${stats.totalPages.toLocaleString('en-IN')} pages extracted`,
              icon: FileText,
              iconBg: 'bg-navy-900 text-brass-300',
            },
            {
              label: 'AI Reports Generated',
              value: analyses.length,
              sub: apiInfo ? `API v${apiInfo.version || '1.0.0'} online` : 'Synced from vault',
              icon: Sparkles,
              iconBg: 'bg-brass-100 text-brass-700',
            },
            {
              label: 'High / Critical Risks',
              value: stats.elevatedRisks,
              sub: 'Requiring counsel review',
              icon: ShieldAlert,
              iconBg: 'bg-rose-100 text-rose-700',
            },
            {
              label: 'Words Reviewed',
              value: stats.totalWords,
              sub: 'Across all documents',
              icon: ShieldCheck,
              iconBg: 'bg-emerald-100 text-emerald-700',
            },
          ].map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <Reveal key={kpi.label} delay={idx * 0.06}>
                <div className="card-executive-hover p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {kpi.label}
                      </p>
                      <p className="mt-2 font-serif text-4xl font-bold text-navy-950">
                        {loading ? '—' : <AnimatedCounter value={kpi.value} />}
                      </p>
                    </div>
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${kpi.iconBg}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <p className="mt-3 text-xs font-medium text-slate-500">{kpi.sub}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Status Bar Chart */}
          <div className="card-executive p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-navy-950">
                  Contract Pipeline Status
                </h2>
                <p className="text-xs text-slate-500">Distribution by processing lifecycle</p>
              </div>
              <Activity className="h-5 w-5 text-brass-600" />
            </div>
            <div className="mt-6 h-64">
              {loading ? (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  Loading chart...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.statusData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EEEAE2" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      cursor={{ fill: '#F7F5F0' }}
                      contentStyle={{
                        background: '#0B182C',
                        border: '1px solid #C59638',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" fill="#0B182C" radius={[8, 8, 0, 0]} maxBarSize={54} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Risk Donut */}
          <div className="card-executive p-6 lg:col-span-5">
            <h2 className="font-serif text-2xl font-semibold text-navy-950">
              Risk Severity Mix
            </h2>
            <p className="text-xs text-slate-500">Overall risk across completed AI reports</p>
            <div className="mt-4 h-64">
              {stats.riskData.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-parchment-100 text-slate-400">
                    <ShieldCheck className="h-7 w-7" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-navy-900">No Analyses Yet</p>
                  <p className="mt-1 max-w-xs text-xs text-slate-500">
                    Run AI analysis on any uploaded contract to visualize risk distribution.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.riskData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={86}
                      paddingAngle={4}
                    >
                      {stats.riskData.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: '#0B182C',
                        border: 'none',
                        borderRadius: '10px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            {stats.riskData.length > 0 && (
              <div className="mt-2 flex flex-wrap justify-center gap-4">
                {stats.riskData.map((d) => (
                  <div key={d.key} className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                    {d.name}: <strong className="text-navy-950">{d.value}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Contracts & Analyses */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Recent Contracts */}
          <div className="card-executive overflow-hidden lg:col-span-7">
            <div className="flex items-center justify-between border-b border-parchment-200 px-6 py-4">
              <div>
                <h2 className="font-serif text-xl font-semibold text-navy-950">Recent Contracts</h2>
                <p className="text-xs text-slate-500">Latest documents ingested via /contracts/upload</p>
              </div>
              <Link
                to="/contracts"
                className="inline-flex items-center gap-1 text-xs font-bold text-brass-700 hover:text-navy-900"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {loading ? (
              <div className="p-8 text-center text-sm text-slate-400">Loading contracts...</div>
            ) : contracts.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-semibold text-navy-900">No contracts in vault</p>
                <p className="mt-1 text-xs text-slate-500">Upload a PDF or TXT contract to get started.</p>
                <Link to="/upload" className="btn-brass mt-4 !py-2 !px-4 !text-xs">
                  <FileUp className="h-3.5 w-3.5" /> Upload First Contract
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-parchment-200">
                {contracts.slice(0, 5).map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-3 px-6 py-4 transition-colors hover:bg-parchment-50 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <FileTypeBadge filename={c.original_name} />
                        <Link
                          to={`/contracts/${c.id}`}
                          className="truncate text-sm font-bold text-navy-950 hover:text-brass-700"
                        >
                          {c.original_name}
                        </Link>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="font-mono">{shortId(c.id)}</span>
                        <span>{c.word_count.toLocaleString('en-IN')} words</span>
                        <span>{formatDate(c.upload_date)}</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <StatusBadge status={c.status} />
                      <button
                        type="button"
                        onClick={() => handleAnalyze(c)}
                        disabled={analyzingId === c.id}
                        className="rounded-lg border border-brass-300 bg-brass-50 px-3 py-1.5 text-xs font-bold text-brass-700 transition-colors hover:bg-brass-100 disabled:opacity-50"
                      >
                        {analyzingId === c.id ? 'Analyzing...' : 'Analyze'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Analyses */}
          <div className="card-executive overflow-hidden lg:col-span-5">
            <div className="flex items-center justify-between border-b border-parchment-200 px-6 py-4">
              <div>
                <h2 className="font-serif text-xl font-semibold text-navy-950">Latest AI Reports</h2>
                <p className="text-xs text-slate-500">From GET /analysis/</p>
              </div>
              <Link
                to="/analyses"
                className="inline-flex items-center gap-1 text-xs font-bold text-brass-700 hover:text-navy-900"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {analyses.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-semibold text-navy-900">No AI reports found</p>
                <p className="mt-1 text-xs text-slate-500">
                  Run an analysis from any contract card to populate risk intelligence here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-parchment-200">
                {analyses.slice(0, 5).map((a) => (
                  <Link
                    key={a.id}
                    to={`/analyses/${a.id}`}
                    className="block px-6 py-4 transition-colors hover:bg-parchment-50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-bold text-navy-950">
                        {a.contract_type}
                      </p>
                      <RiskBadge level={a.overall_risk_level} compact />
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {a.summary}
                    </p>
                    <p className="mt-2 font-mono text-[11px] text-slate-400">
                      {a.key_clauses.length} clauses • {a.risk_flags.length} risks •{' '}
                      {formatDate(a.analysis_date)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

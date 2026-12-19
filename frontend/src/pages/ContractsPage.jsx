import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  FileUp,
  LayoutGrid,
  List,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { PageTransition } from '../components/ui/MotionPrimitives';
import { FileTypeBadge, StatusBadge } from '../components/ui/Badges';
import { formatDate, shortId, vakeelApi } from '../services/api';
import { useToast } from '../components/ui/Toast';

export default function ContractsPage() {
  const toast = useToast();
  const navigate = useNavigate();

  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // grid | table
  const [sortBy, setSortBy] = useState('newest');
  const [analyzingId, setAnalyzingId] = useState(null);

  const loadContracts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await vakeelApi.listContracts();
      setContracts(res.contracts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContracts();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contracts
      .filter((c) => {
        if (statusFilter !== 'all' && c.status !== statusFilter) return false;
        if (!q) return true;
        return (
          c.original_name.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.contract_id.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'words') return (b.word_count || 0) - (a.word_count || 0);
        if (sortBy === 'name') return a.original_name.localeCompare(b.original_name);
        return new Date(b.upload_date || 0).getTime() - new Date(a.upload_date || 0).getTime();
      });
  }, [contracts, search, statusFilter, sortBy]);

  const handleAnalyze = async (c) => {
    setAnalyzingId(c.id);
    try {
      const res = await vakeelApi.analyzeContract(c.id);
      toast.success('Analysis Complete', res.message);
      if (res.id) navigate(`/analyses/${res.id}`);
      else await loadContracts();
    } catch (err) {
      toast.error('Analysis Failed', err.message);
      await loadContracts();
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
            <span className="font-mono text-xs font-semibold text-brass-700">GET /contracts/</span>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-navy-950 sm:text-4xl">
              Contract Vault
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Browse, search, inspect, and run AI risk analysis on every uploaded agreement.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={loadContracts} className="btn-secondary !py-2.5">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link to="/upload" className="btn-brass !py-2.5">
              <FileUp className="h-4 w-4" />
              Upload Contract
            </Link>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="card-executive mt-8 flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search filename or contract ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-executive pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'uploaded', label: 'Uploaded' },
              { id: 'in_progress', label: 'Analyzing' },
              { id: 'completed', label: 'Analyzed' },
              { id: 'failed', label: 'Failed' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === pill.id
                    ? 'bg-navy-900 text-white'
                    : 'bg-parchment-100 text-slate-600 hover:bg-parchment-200'
                }`}
              >
                {pill.label}
              </button>
            ))}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-parchment-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 focus:border-brass-500 focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="words">Word Count</option>
              <option value="name">Filename A–Z</option>
            </select>

            <div className="flex rounded-xl border border-parchment-300 bg-parchment-50 p-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`rounded-lg p-1.5 ${
                  viewMode === 'grid' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-400'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`rounded-lg p-1.5 ${
                  viewMode === 'table' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-400'
                }`}
                aria-label="Table view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="card-executive h-52 animate-pulse bg-white p-6">
                <div className="h-4 w-20 rounded bg-parchment-200" />
                <div className="mt-4 h-6 w-3/4 rounded bg-parchment-200" />
                <div className="mt-3 h-4 w-1/2 rounded bg-parchment-100" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card-executive mt-10 p-14 text-center">
            <p className="font-serif text-2xl font-semibold text-navy-950">
              No matching contracts found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {contracts.length === 0
                ? 'Upload your first PDF or TXT contract to populate the vault.'
                : 'Try adjusting your search query or status filter.'}
            </p>
            <Link to="/upload" className="btn-brass mt-6">
              <FileUp className="h-4 w-4" /> Upload Contract
            </Link>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <div key={c.id} className="card-executive-hover flex flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <FileTypeBadge filename={c.original_name} />
                  <StatusBadge status={c.status} />
                </div>

                <Link
                  to={`/contracts/${c.id}`}
                  className="mt-4 line-clamp-2 font-serif text-xl font-semibold text-navy-950 hover:text-brass-700"
                >
                  {c.original_name}
                </Link>
                <p className="mt-1 font-mono text-[11px] text-slate-400">
                  ID: {shortId(c.id)}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-parchment-50 p-3 text-xs">
                  <div>
                    <p className="text-slate-500">Words</p>
                    <p className="font-bold text-navy-950">{c.word_count.toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Uploaded</p>
                    <p className="font-bold text-navy-950">{formatDate(c.upload_date)}</p>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <Link
                    to={`/contracts/${c.id}`}
                    className="btn-secondary flex-1 !py-2 !px-3 !text-xs"
                  >
                    Open
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleAnalyze(c)}
                    disabled={analyzingId === c.id}
                    className="btn-brass flex-1 !py-2 !px-3 !text-xs"
                  >
                    {analyzingId === c.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {analyzingId === c.id ? 'Running...' : 'Analyze'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card-executive mt-8 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-parchment-200 text-left text-sm">
                <thead className="bg-parchment-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Contract</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Words</th>
                    <th className="px-6 py-3.5">Uploaded</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-parchment-200 bg-white">
                  {filtered.map((c) => (
                    <tr key={c.id} className="transition-colors hover:bg-parchment-50/70">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <FileTypeBadge filename={c.original_name} />
                          <div className="min-w-0">
                            <Link
                              to={`/contracts/${c.id}`}
                              className="block max-w-xs truncate font-bold text-navy-950 hover:text-brass-700"
                            >
                              {c.original_name}
                            </Link>
                            <span className="font-mono text-[11px] text-slate-400">
                              {shortId(c.id)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold text-navy-900">
                        {c.word_count.toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {formatDate(c.upload_date)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            to={`/contracts/${c.id}`}
                            className="btn-secondary !py-1.5 !px-3 !text-xs"
                          >
                            View
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleAnalyze(c)}
                            disabled={analyzingId === c.id}
                            className="btn-brass !py-1.5 !px-3 !text-xs"
                          >
                            {analyzingId === c.id ? 'Running...' : 'Analyze'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
}

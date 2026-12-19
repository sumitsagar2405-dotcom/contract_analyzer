import React, { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Loader2,
  Play,
  RefreshCw,
  Server,
  XCircle,
} from 'lucide-react';
import { PageTransition } from '../components/ui/MotionPrimitives';
import { API_BASE_URL, vakeelApi } from '../services/api';

const ENDPOINTS = [
  {
    id: 'root',
    method: 'GET',
    path: '/',
    desc: 'Root API metadata, version, and advertised routes.',
    testable: true,
    run: () => vakeelApi.getRoot(),
  },
  {
    id: 'list-contracts',
    method: 'GET',
    path: '/contracts/',
    desc: 'List all uploaded contracts stored in MongoDB (text excluded).',
    testable: true,
    run: () => vakeelApi.listContracts(),
  },
  {
    id: 'upload-contract',
    method: 'POST',
    path: '/contracts/upload',
    desc: 'Upload a .pdf or .txt contract file (max 10 MB) for text extraction.',
    testable: false,
    note: 'Connected via /upload page drag-and-drop form.',
  },
  {
    id: 'get-contract',
    method: 'GET',
    path: '/contracts/{contract_id}',
    desc: 'Retrieve full contract metadata and extracted document text by ID.',
    testable: false,
    note: 'Connected via /contracts/:id detail reader.',
  },
  {
    id: 'analyze-contract',
    method: 'POST',
    path: '/analysis/analysis/{contract_id}',
    desc: 'Trigger Gemini AI Indian Contract Law analysis and persist report.',
    testable: false,
    note: 'Connected via Analyze buttons on /upload, /contracts, and /contracts/:id.',
  },
  {
    id: 'list-analyses',
    method: 'GET',
    path: '/analysis/',
    desc: 'Retrieve all completed contract analysis reports.',
    testable: true,
    run: () => vakeelApi.listAnalyses(),
  },
  {
    id: 'get-analysis',
    method: 'GET',
    path: '/analysis/{analysis_id}',
    desc: 'Retrieve a specific structured analysis report by ID.',
    testable: false,
    note: 'Connected via /analyses/:id executive brief page.',
  },
  {
    id: 'contract-analyses',
    method: 'GET',
    path: '/analysis/contract/{contract_id}',
    desc: 'List all historical analyses linked to a specific contract.',
    testable: false,
    note: 'Connected via Analysis History tab on /contracts/:id.',
  },
];

export default function ApiStatusPage() {
  const [results, setResults] = useState({});
  const [runningAll, setRunningAll] = useState(false);

  const runCheck = async (ep) => {
    setResults((prev) => ({ ...prev, [ep.id]: { loading: true } }));
    try {
      const res = await ep.run();
      setResults((prev) => ({
        ...prev,
        [ep.id]: {
          loading: false,
          ok: true,
          status: res.status || 200,
          latencyMs: res.latencyMs ?? 0,
          payload: res.raw ?? res.data,
        },
      }));
    } catch (err) {
      setResults((prev) => ({
        ...prev,
        [ep.id]: {
          loading: false,
          ok: false,
          status: err.status || 0,
          error: err.message,
          payload: err.raw,
        },
      }));
    }
  };

  const runAll = async () => {
    setRunningAll(true);
    await Promise.all(ENDPOINTS.filter((e) => e.testable).map((e) => runCheck(e)));
    setRunningAll(false);
  };

  useEffect(() => {
    runAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <PageTransition className="py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-brass-700">
              <Server className="h-3.5 w-3.5" />
              Proxy Target: {API_BASE_URL} → http://127.0.0.1:8000
            </span>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-navy-950 sm:text-4xl">
              Live API Console &amp; Health
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Every backend endpoint wired cleanly through Vite’s same-origin proxy — zero backend edits required.
            </p>
          </div>
          <button
            type="button"
            onClick={runAll}
            disabled={runningAll}
            className="btn-brass !py-2.5"
          >
            <RefreshCw className={`h-4 w-4 ${runningAll ? 'animate-spin' : ''}`} />
            Ping All GET Endpoints
          </button>
        </div>

        {/* Endpoint Cards */}
        <div className="mt-8 space-y-4">
          {ENDPOINTS.map((ep) => {
            const state = results[ep.id];
            return (
              <div key={ep.id} className="card-executive overflow-hidden">
                <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                          ep.method === 'POST'
                            ? 'bg-brass-100 text-brass-800'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {ep.method}
                      </span>
                      <code className="font-mono text-sm font-semibold text-navy-950">
                        {ep.path}
                      </code>
                      {state && !state.loading && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            state.ok
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {state.ok ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <XCircle className="h-3 w-3" />
                          )}
                          HTTP {state.status || 'ERR'}
                          {state.latencyMs > 0 ? ` • ${state.latencyMs}ms` : ''}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">{ep.desc}</p>
                    {ep.note && (
                      <p className="mt-1 text-[11px] font-medium text-brass-700">{ep.note}</p>
                    )}
                  </div>

                  {ep.testable && (
                    <button
                      type="button"
                      onClick={() => runCheck(ep)}
                      disabled={state?.loading}
                      className="btn-secondary shrink-0 !py-2 !px-4 !text-xs"
                    >
                      {state?.loading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      )}
                      Test Live
                    </button>
                  )}
                </div>

                {state && !state.loading && (state.payload || state.error) && (
                  <div className="border-t border-parchment-200 bg-navy-950 p-4">
                    <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold text-slate-400">
                      <Activity className="h-3.5 w-3.5 text-brass-400" />
                      {state.ok ? 'Live Response Payload' : `Error: ${state.error}`}
                    </div>
                    <pre className="max-h-52 overflow-auto font-mono text-[11px] leading-relaxed text-emerald-200">
                      {JSON.stringify(state.payload ?? { error: state.error }, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </PageTransition>
  );
}

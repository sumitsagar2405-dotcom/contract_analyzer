/**
 * VakeelAI Frontend API Client
 * Connects to every FastAPI backend endpoint via Vite proxy (/api -> http://127.0.0.1:8000)
 * without modifying any backend file.
 *
 * Includes defensive response normalization for backend model quirks
 * (e.g., "Upoaded" status, "LOW" casing, "recomendation(s)" spelling,
 *  and list_analysis vs list_analyses response shapes).
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export class ApiError extends Error {
  constructor(message, status = 0, raw = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.raw = raw;
  }
}

export function extractErrorMessage(data, fallback = 'Request failed') {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.detail) {
    return typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
  }
  if (data.details) {
    return typeof data.details === 'string' ? data.details : JSON.stringify(data.details);
  }
  if (data.message) return data.message;
  if (data.error) return data.error;
  return fallback;
}

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const start = performance.now();

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...(options.headers || {}),
      },
    });
  } catch (networkErr) {
    throw new ApiError(
      'Unable to reach the VakeelAI backend server. Make sure FastAPI is running on http://127.0.0.1:8000.',
      0,
      networkErr
    );
  }

  const latencyMs = Math.round(performance.now() - start);
  const contentType = response.headers.get('content-type') || '';
  let data = null;

  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    try {
      data = await response.text();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const defaultMsg =
      response.status === 404
        ? 'The requested resource was not found.'
        : response.status === 429
          ? 'AI quota exhausted. Please retry once the quota resets.'
          : response.status === 503
            ? 'The AI service is temporarily unavailable.'
            : response.status >= 500
              ? 'Backend encountered an internal server error.'
              : `Request failed (${response.status}).`;
    throw new ApiError(extractErrorMessage(data, defaultMsg), response.status, data);
  }

  return { data, status: response.status, latencyMs };
}

/* -------------------------------------------------------------------------- */
/*                                Normalizers                                 */
/* -------------------------------------------------------------------------- */

export function normalizeRiskLevel(level) {
  const val = String(level || 'low').trim().toLowerCase();
  if (val === 'critical') return 'critical';
  if (val === 'high') return 'high';
  if (val === 'medium' || val === 'med') return 'medium';
  return 'low';
}

export function normalizeStatus(rawStatus, analysisStatus) {
  const combined = String(analysisStatus || rawStatus || 'uploaded').trim().toLowerCase();
  if (combined.includes('comp')) return 'completed';
  if (combined.includes('prog') || combined.includes('analyz')) return 'in_progress';
  if (combined.includes('fail') || combined.includes('err')) return 'failed';
  if (combined.includes('upo') || combined.includes('upl')) return 'uploaded';
  return combined;
}

export function normalizeContract(raw = {}) {
  const id = String(raw.id || raw._id || '');
  const status = normalizeStatus(raw.status, raw.analysis_status);
  return {
    id,
    contract_id: raw.contract_id || '',
    file_name: raw.file_name || '',
    original_name: raw.original_name || raw.file_name || 'Untitled Contract',
    upload_date: raw.upload_date || '',
    text_content: typeof raw.text_content === 'string' ? raw.text_content : '',
    page_count: Number(raw.page_count || 0),
    word_count: Number(raw.word_count || 0),
    status,
    raw_status: raw.analysis_status || raw.status || 'Uploaded',
  };
}

export function normalizeAnalysis(raw = {}) {
  const rawClauses = raw.key_clauses || raw.key_cluses || [];
  const rawRisks = raw.risk_flags || raw.risk_flag || [];
  const rawRecs = raw.recommendations || raw.recomendations || [];

  return {
    id: String(raw.id || raw._id || ''),
    contract_id: raw.contract_id ? String(raw.contract_id) : '',
    analysis_date: raw.analysis_date || '',
    summary: raw.summary || 'No summary provided.',
    contract_type: raw.contract_type || 'General Agreement',
    overall_risk_level: normalizeRiskLevel(raw.overall_risk_level),
    key_clauses: Array.isArray(rawClauses)
      ? rawClauses.map((c) => ({
          clause_title: c.clause_title || 'Untitled Clause',
          clause_text: c.clause_text || '',
          explanation: c.explanation || '',
          is_standard: Boolean(c.is_standard),
        }))
      : [],
    risk_flags: Array.isArray(rawRisks)
      ? rawRisks.map((r) => ({
          risk_title: r.risk_title || 'Identified Risk',
          risk_level: normalizeRiskLevel(r.risk_level),
          description: r.description || '',
          recommendation: r.recommendation || r.recomendation || '',
          clause_reference: r.clause_reference || '',
        }))
      : [],
    recommendations: Array.isArray(rawRecs) ? rawRecs : [],
    raw,
  };
}

/* -------------------------------------------------------------------------- */
/*                               API Endpoints                                */
/* -------------------------------------------------------------------------- */

export const vakeelApi = {
  /** GET / — Root API info & health check */
  async getRoot() {
    const res = await request('/');
    return res;
  },

  /** POST /contracts/upload — Upload PDF or TXT contract */
  async uploadContract(file, onProgress) {
    const formData = new FormData();
    formData.append('file', file);

    // Use XMLHttpRequest so we can display real upload progress
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const start = performance.now();
      xhr.open('POST', `${API_BASE_URL}/contracts/upload`, true);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && typeof onProgress === 'function') {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        const latencyMs = Math.round(performance.now() - start);
        let payload = null;
        try {
          payload = JSON.parse(xhr.responseText);
        } catch {
          payload = xhr.responseText;
        }
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({
            id: String(payload?.id || payload?.contract?.id || ''),
            message: payload?.message || 'File uploaded successfully',
            contract: normalizeContract(payload?.contract || {}),
            raw: payload,
            latencyMs,
          });
        } else {
          reject(
            new ApiError(
              extractErrorMessage(payload, `Upload failed (${xhr.status}).`),
              xhr.status,
              payload
            )
          );
        }
      };

      xhr.onerror = () => {
        reject(
          new ApiError(
            'Network error while uploading contract. Ensure FastAPI backend is running on port 8000.',
            0
          )
        );
      };

      xhr.send(formData);
    });
  },

  /** GET /contracts/ — List all uploaded contracts */
  async listContracts() {
    const res = await request('/contracts/');
    const list = Array.isArray(res.data?.contracts)
      ? res.data.contracts
      : Array.isArray(res.data)
        ? res.data
        : [];
    return {
      contracts: list.map(normalizeContract).sort((a, b) => {
        const ta = new Date(a.upload_date || 0).getTime();
        const tb = new Date(b.upload_date || 0).getTime();
        return tb - ta;
      }),
      status: res.status,
      latencyMs: res.latencyMs,
      raw: res.data,
    };
  },

  /** GET /contracts/{contract_id} — Fetch full contract including extracted text */
  async getContract(contractId) {
    const res = await request(`/contracts/${encodeURIComponent(contractId)}`);
    return {
      contract: normalizeContract(res.data?.contract || res.data || {}),
      status: res.status,
      latencyMs: res.latencyMs,
      raw: res.data,
    };
  },

  /** POST /analysis/analysis/{contract_id} — Run AI legal analysis */
  async analyzeContract(contractId) {
    const res = await request(`/analysis/analysis/${encodeURIComponent(contractId)}`, {
      method: 'POST',
    });
    return {
      id: String(res.data?.id || res.data?.analysis?.id || ''),
      message: res.data?.message || 'Contract analyzed successfully',
      analysis: normalizeAnalysis(res.data?.analysis || res.data || {}),
      status: res.status,
      latencyMs: res.latencyMs,
      raw: res.data,
    };
  },

  /** GET /analysis/ — List all analyses (handles both {analyses} and {analysis} and 404 empty) */
  async listAnalyses() {
    try {
      const res = await request('/analysis/');
      const list = Array.isArray(res.data?.analyses)
        ? res.data.analyses
        : Array.isArray(res.data?.analysis)
          ? res.data.analysis
          : Array.isArray(res.data)
            ? res.data
            : [];
      return {
        analyses: list.map(normalizeAnalysis).sort((a, b) => {
          const ta = new Date(a.analysis_date || 0).getTime();
          const tb = new Date(b.analysis_date || 0).getTime();
          return tb - ta;
        }),
        status: res.status,
        latencyMs: res.latencyMs,
        raw: res.data,
      };
    } catch (err) {
      // Backend list_analysis returns 404 when collection is empty
      if (err instanceof ApiError && err.status === 404) {
        return { analyses: [], status: 404, latencyMs: 0, raw: err.raw, emptyFrom404: true };
      }
      throw err;
    }
  },

  /** GET /analysis/{analysis_id} — Fetch a specific analysis report */
  async getAnalysis(analysisId) {
    const res = await request(`/analysis/${encodeURIComponent(analysisId)}`);
    return {
      analysis: normalizeAnalysis(res.data?.analysis || res.data || {}),
      status: res.status,
      latencyMs: res.latencyMs,
      raw: res.data,
    };
  },

  /** GET /analysis/contract/{contract_id} — Fetch all analyses for a specific contract */
  async getAnalysesForContract(contractId) {
    const res = await request(`/analysis/contract/${encodeURIComponent(contractId)}`);
    const list = Array.isArray(res.data?.analyses)
      ? res.data.analyses
      : Array.isArray(res.data?.analysis)
        ? res.data.analysis
        : [];
    return {
      analyses: list.map(normalizeAnalysis),
      total: Number(res.data?.total ?? list.length),
      status: res.status,
      latencyMs: res.latencyMs,
      raw: res.data,
    };
  },
};

export function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function shortId(id, len = 8) {
  if (!id) return '—';
  return id.length <= len + 4 ? id : `${id.slice(0, len)}…${id.slice(-4)}`;
}

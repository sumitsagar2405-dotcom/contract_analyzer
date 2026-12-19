import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileText,
  FileUp,
  Loader2,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PageTransition } from '../components/ui/MotionPrimitives';
import { FileTypeBadge } from '../components/ui/Badges';
import { formatFileSize, shortId, vakeelApi } from '../services/api';
import { useToast } from '../components/ui/Toast';

const MAX_MB = 10;
const ALLOWED_EXT = ['.pdf', '.txt'];

export default function UploadPage() {
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const toast = useToast();

  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [autoAnalyze, setAutoAnalyze] = useState(false);
  const [stage, setStage] = useState('idle'); // idle | uploading | analyzing | done | error
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null); // { id, contract, analysisId? }

  const validateAndPick = (candidate) => {
    setError(null);
    setResult(null);
    if (!candidate) return;
    const ext = candidate.name.slice(candidate.name.lastIndexOf('.')).toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      setError(`Unsupported file type "${ext || 'unknown'}". Only .pdf and .txt files are allowed.`);
      return;
    }
    if (candidate.size > MAX_MB * 1024 * 1024) {
      setError(`File exceeds the ${MAX_MB} MB limit (${formatFileSize(candidate.size)}).`);
      return;
    }
    setFile(candidate);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const dropped = e.dataTransfer?.files?.[0];
    validateAndPick(dropped);
  };

  const handleUpload = async () => {
    if (!file) return;
    setError(null);
    setProgress(0);
    setStage('uploading');

    try {
      const uploadRes = await vakeelApi.uploadContract(file, (pct) => setProgress(pct));
      toast.success('Contract Uploaded', `${uploadRes.contract.original_name} saved to vault.`);

      let analysisId = null;
      let analysisError = null;

      if (autoAnalyze && uploadRes.id) {
        setStage('analyzing');
        try {
          const analysisRes = await vakeelApi.analyzeContract(uploadRes.id);
          analysisId = analysisRes.id;
          toast.success('AI Analysis Complete', analysisRes.message);
        } catch (err) {
          analysisError = err.message;
          toast.error('Upload Succeeded, Analysis Failed', err.message);
        }
      }

      setResult({
        id: uploadRes.id,
        contract: uploadRes.contract,
        message: uploadRes.message,
        latencyMs: uploadRes.latencyMs,
        analysisId,
        analysisError,
      });
      setStage('done');
    } catch (err) {
      setError(err.message);
      setStage('error');
      toast.error('Upload Failed', err.message);
    }
  };

  const runAnalysisNow = async () => {
    if (!result?.id) return;
    setStage('analyzing');
    setError(null);
    try {
      const res = await vakeelApi.analyzeContract(result.id);
      toast.success('AI Analysis Complete', res.message);
      setResult((prev) => ({ ...prev, analysisId: res.id, analysisError: null }));
      setStage('done');
      if (res.id) navigate(`/analyses/${res.id}`);
    } catch (err) {
      setError(err.message);
      setResult((prev) => ({ ...prev, analysisError: err.message }));
      setStage('done');
      toast.error('Analysis Failed', err.message);
    }
  };

  const resetForm = () => {
    setFile(null);
    setStage('idle');
    setProgress(0);
    setError(null);
    setResult(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <PageTransition className="py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brass-300 bg-brass-50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-brass-700">
            <FileUp className="h-3.5 w-3.5" />
            POST /contracts/upload
          </span>
          <h1 className="mt-4 font-serif text-4xl font-semibold text-navy-950 sm:text-5xl">
            Upload &amp; Analyze Your Contract
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Securely ingest PDF or TXT agreements up to 10 MB. VakeelAI extracts structured text
            into MongoDB and prepares it for instant Gemini-powered Indian Contract Law review.
          </p>
        </div>

        {/* Main Workspace Card */}
        <div className="card-executive mt-10 overflow-hidden">
          <AnimatePresence mode="wait">
            {stage === 'done' && result ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-8 sm:p-10"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                    <FileCheck2 className="h-8 w-8" />
                  </div>
                  <h2 className="mt-4 font-serif text-3xl font-semibold text-navy-950">
                    Contract Ingested Successfully
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{result.message}</p>
                </div>

                {/* Extracted Metrics */}
                <div className="mt-8 grid gap-4 sm:grid-cols-4">
                  {[
                    { label: 'Original File', value: result.contract.original_name },
                    { label: 'Vault ID', value: shortId(result.id), mono: true },
                    { label: 'Word Count', value: result.contract.word_count.toLocaleString('en-IN') },
                    { label: 'Response Time', value: `${result.latencyMs} ms` },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl border border-parchment-200 bg-parchment-50 p-4"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {m.label}
                      </p>
                      <p
                        className={`mt-1 truncate text-sm font-bold text-navy-950 ${
                          m.mono ? 'font-mono' : ''
                        }`}
                      >
                        {m.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Text Snippet Preview */}
                {result.contract.text_content && (
                  <div className="mt-6 rounded-xl border border-parchment-300 bg-parchment-50 p-5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-brass-700">
                      Extracted Text Preview
                    </p>
                    <p className="mt-2 line-clamp-5 whitespace-pre-line font-mono text-xs leading-relaxed text-slate-700">
                      {result.contract.text_content}
                    </p>
                  </div>
                )}

                {/* Analysis warning if auto-analyze failed */}
                {result.analysisError && (
                  <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <p className="font-bold">AI analysis returned an error</p>
                      <p className="mt-0.5">{result.analysisError}</p>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  {result.analysisId ? (
                    <Link to={`/analyses/${result.analysisId}`} className="btn-brass">
                      <Sparkles className="h-4 w-4" />
                      Open AI Analysis Report
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <button type="button" onClick={runAnalysisNow} className="btn-brass">
                      <Sparkles className="h-4 w-4" />
                      Run AI Analysis Now
                    </button>
                  )}
                  <Link to={`/contracts/${result.id}`} className="btn-primary">
                    <FileText className="h-4 w-4" />
                    View Full Contract
                  </Link>
                  <button type="button" onClick={resetForm} className="btn-secondary">
                    Upload Another
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="upload-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-8 sm:p-10"
              >
                {/* Dropzone */}
                <div
                  onDragEnter={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                  }}
                  onDrop={handleDrop}
                  onClick={() => stage === 'idle' || stage === 'error' ? inputRef.current?.click() : null}
                  className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-all duration-200 ${
                    dragActive
                      ? 'border-brass-500 bg-brass-50/70 scale-[1.01]'
                      : file
                        ? 'border-emerald-300 bg-emerald-50/30'
                        : 'border-parchment-300 bg-parchment-50 hover:border-brass-400 hover:bg-brass-50/30'
                  }`}
                >
                  <input
                    ref={inputRef}
                    type="file"
                    accept=".pdf,.txt"
                    className="hidden"
                    onChange={(e) => validateAndPick(e.target.files?.[0])}
                  />

                  {file ? (
                    <div className="flex flex-col items-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                        <CheckCircle2 className="h-7 w-7" />
                      </div>
                      <div className="mt-4 flex items-center gap-2">
                        <FileTypeBadge filename={file.name} />
                        <span className="text-base font-bold text-navy-950">{file.name}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatFileSize(file.size)} • Ready for extraction
                      </p>
                      {(stage === 'idle' || stage === 'error') && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            resetForm();
                          }}
                          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove File
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-900 text-brass-300 shadow-executive">
                        <FileUp className="h-7 w-7" />
                      </div>
                      <p className="mt-5 text-base font-bold text-navy-950">
                        Drag &amp; drop your contract here, or{' '}
                        <span className="text-brass-700 underline decoration-brass-400 underline-offset-4">
                          browse files
                        </span>
                      </p>
                      <p className="mt-1.5 text-xs text-slate-500">
                        Accepts <strong>.PDF</strong> and <strong>.TXT</strong> documents • Maximum file size{' '}
                        <strong>10 MB</strong>
                      </p>
                    </>
                  )}
                </div>

                {/* Error Alert */}
                {error && (
                  <div className="mt-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span className="font-medium">{error}</span>
                  </div>
                )}

                {/* Progress Indicator */}
                {(stage === 'uploading' || stage === 'analyzing') && (
                  <div className="mt-6 rounded-xl border border-brass-200 bg-brass-50/70 p-5">
                    <div className="flex items-center justify-between text-xs font-bold text-navy-900">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin text-brass-600" />
                        {stage === 'uploading'
                          ? `Uploading & Extracting Text... (${progress}%)`
                          : 'Running Gemini AI Contract Law Analysis...'}
                      </span>
                      <span className="font-mono text-brass-700">
                        {stage === 'uploading' ? 'Step 1/2' : 'Step 2/2'}
                      </span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white">
                      <motion.div
                        className="h-full rounded-full bg-gold-gradient"
                        initial={{ width: '0%' }}
                        animate={{
                          width: stage === 'uploading' ? `${Math.max(progress, 15)}%` : '92%',
                        }}
                        transition={{ duration: 0.4 }}
                      />
                    </div>
                  </div>
                )}

                {/* Options */}
                <div className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-parchment-200 bg-parchment-50 p-4 sm:flex-row sm:items-center">
                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={autoAnalyze}
                      onChange={(e) => setAutoAnalyze(e.target.checked)}
                      className="h-4 w-4 rounded border-parchment-300 text-navy-900 focus:ring-brass-400"
                    />
                    <div>
                      <p className="text-sm font-bold text-navy-950">
                        Automatically run AI Legal Analysis after upload
                      </p>
                      <p className="text-xs text-slate-500">
                        Chains POST /contracts/upload → POST /analysis/analysis/{'{id}'}
                      </p>
                    </div>
                  </label>
                  <button
                    type="button"
                    onClick={handleUpload}
                    disabled={!file || stage === 'uploading' || stage === 'analyzing'}
                    className="btn-brass shrink-0 !px-7"
                  >
                    {stage === 'uploading' || stage === 'analyzing' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <FileUp className="h-4 w-4" />
                        {autoAnalyze ? 'Upload & Analyze' : 'Upload to Vault'}
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Security Assurance Strip */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'Format & Size Validation',
              desc: 'Only verified .pdf and .txt agreements under 10 MB are accepted.',
            },
            {
              icon: FileText,
              title: 'Automated Text Extraction',
              desc: 'Server-side PyPDF2 parsing calculates pages, word counts, and raw text.',
            },
            {
              icon: Sparkles,
              title: 'Instant Analysis Ready',
              desc: 'Trigger AI review right away or batch-analyze later from the Vault.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-xl border border-parchment-200 bg-white/80 p-4"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900/5 text-navy-900">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-navy-950">{item.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PageTransition>
  );
}

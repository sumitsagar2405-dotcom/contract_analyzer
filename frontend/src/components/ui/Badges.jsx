import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  FileType,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
  XCircle,
} from 'lucide-react';
import { normalizeRiskLevel, normalizeStatus } from '../../services/api';

const RISK_CONFIG = {
  low: {
    label: 'Low Risk',
    short: 'LOW',
    bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    dot: 'bg-emerald-500',
    hex: '#059669',
    icon: ShieldCheck,
  },
  medium: {
    label: 'Medium Risk',
    short: 'MEDIUM',
    bg: 'bg-amber-50 border-amber-200 text-amber-800',
    dot: 'bg-amber-500',
    hex: '#D97706',
    icon: AlertTriangle,
  },
  high: {
    label: 'High Risk',
    short: 'HIGH',
    bg: 'bg-orange-50 border-orange-200 text-orange-800',
    dot: 'bg-orange-500',
    hex: '#EA580C',
    icon: ShieldAlert,
  },
  critical: {
    label: 'Critical Risk',
    short: 'CRITICAL',
    bg: 'bg-rose-50 border-rose-200 text-rose-800',
    dot: 'bg-rose-600',
    hex: '#DC2626',
    icon: AlertOctagon,
  },
};

export function getRiskMeta(level) {
  return RISK_CONFIG[normalizeRiskLevel(level)] || RISK_CONFIG.low;
}

export function RiskBadge({ level, compact = false }) {
  const meta = getRiskMeta(level);
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${meta.bg} ${
        compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      }`}
    >
      <Icon className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      {compact ? meta.short : meta.label}
    </span>
  );
}

const STATUS_CONFIG = {
  uploaded: {
    label: 'Uploaded',
    bg: 'bg-sky-50 border-sky-200 text-sky-800',
    icon: UploadCloud,
    spin: false,
  },
  in_progress: {
    label: 'Analyzing',
    bg: 'bg-brass-50 border-brass-300 text-brass-700',
    icon: Loader2,
    spin: true,
  },
  completed: {
    label: 'Analyzed',
    bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    icon: CheckCircle2,
    spin: false,
  },
  failed: {
    label: 'Failed',
    bg: 'bg-rose-50 border-rose-200 text-rose-800',
    icon: XCircle,
    spin: false,
  },
};

export function StatusBadge({ status }) {
  const key = normalizeStatus(status);
  const meta = STATUS_CONFIG[key] || {
    label: status || 'Pending',
    bg: 'bg-slate-100 border-slate-200 text-slate-700',
    icon: Clock,
    spin: false,
  };
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.bg}`}
    >
      <Icon className={`h-3 w-3 ${meta.spin ? 'animate-spin' : ''}`} />
      {meta.label}
    </span>
  );
}

export function FileTypeBadge({ filename = '' }) {
  const isPdf = filename.toLowerCase().endsWith('.pdf');
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
        isPdf
          ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
          : 'bg-navy-800/5 text-navy-700 ring-1 ring-inset ring-navy-700/15'
      }`}
    >
      {isPdf ? <FileText className="h-3 w-3" /> : <FileType className="h-3 w-3" />}
      {isPdf ? 'PDF' : 'TXT'}
    </span>
  );
}

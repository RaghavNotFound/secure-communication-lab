import React from 'react';
import { Shield, ShieldCheck, ShieldAlert, ShieldX, Check, AlertTriangle, X } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * SecurityPropertyStatus Component
 * Displays compact real-time evaluation of:
 * - CONFIDENTIALITY
 * - INTEGRITY
 * - AUTHENTICATION
 */
export default function SecurityPropertyStatus({
  mode = 'normal',
  transmissionState = 'idle',
}) {
  const isFinished = transmissionState === 'success' || transmissionState === 'rejected';

  const getStatus = () => {
    if (!isFinished) {
      return {
        confidentiality: { status: 'Preserved', badge: 'Active', color: 'emerald' },
        integrity: {
          status: mode === 'tamper' ? 'Targeted' : 'Active',
          badge: mode === 'tamper' ? 'In Danger' : 'Monitored',
          color: mode === 'tamper' ? 'amber' : 'emerald',
        },
        authentication: {
          status: mode === 'wrong_key' ? 'Key Dependent' : 'Active',
          badge: 'NIST SP 800-38D',
          color: 'cyan',
        },
        note: null,
      };
    }

    if (mode === 'normal') {
      return {
        confidentiality: { status: 'Preserved', badge: '✓ Preserved', color: 'emerald' },
        integrity: { status: 'Intact', badge: '✓ Intact', color: 'emerald' },
        authentication: { status: 'Verified', badge: '✓ Verified', color: 'emerald' },
        note: null,
      };
    }

    if (mode === 'intercept') {
      return {
        confidentiality: { status: 'Preserved', badge: '✓ Preserved', color: 'emerald' },
        integrity: { status: 'Intact', badge: '✓ Intact', color: 'emerald' },
        authentication: { status: 'Verified', badge: '✓ Verified', color: 'emerald' },
        note: 'Encrypted traffic observed; plaintext protected.',
      };
    }

    if (mode === 'tamper') {
      return {
        confidentiality: { status: 'Preserved', badge: '✓ Preserved', color: 'emerald' },
        integrity: { status: 'Attack Detected', badge: 'ATTACK DETECTED', color: 'rose' },
        authentication: { status: 'Failed', badge: 'FAILED', color: 'rose' },
        note: 'Ciphertext modified in transit; authentication tag mismatch rejected.',
      };
    }

    if (mode === 'wrong_key') {
      return {
        confidentiality: { status: 'Preserved', badge: '✓ Preserved', color: 'emerald' },
        integrity: { status: 'Unmodified', badge: 'UNMODIFIED', color: 'slate' },
        authentication: { status: 'Failed', badge: 'FAILED', color: 'rose' },
        note: 'Wire data untouched; incorrect AES key rejected by authentication check.',
      };
    }

    return null;
  };

  const status = getStatus();
  if (!status) return null;

  const renderItem = (label, item) => {
    let badgeClass = 'bg-slate-900 text-slate-300 border-slate-700';
    if (item.color === 'emerald') {
      badgeClass = 'bg-emerald-950/60 text-emerald-400 border-emerald-800/60';
    } else if (item.color === 'rose') {
      badgeClass = 'bg-rose-950/80 text-rose-300 border-rose-600/80 font-bold';
    } else if (item.color === 'amber') {
      badgeClass = 'bg-amber-950/60 text-amber-300 border-amber-800/60';
    } else if (item.color === 'cyan') {
      badgeClass = 'bg-cyan-950/60 text-cyan-300 border-cyan-800/60';
    }

    return (
      <div className="flex items-center justify-between sm:justify-start gap-2 text-xs font-mono">
        <span className="text-slate-400 uppercase tracking-wider text-[10px] font-semibold">
          {label}:
        </span>
        <span className={`px-2 py-0.5 rounded border text-[11px] ${badgeClass}`}>
          {item.badge}
        </span>
      </div>
    );
  };

  return (
    <div className="rounded-xl glass-panel p-3 sm:px-4 border border-slate-800/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <div className="flex flex-wrap items-center gap-3 sm:gap-6">
        {renderItem('Confidentiality', status.confidentiality)}
        {renderItem('Integrity', status.integrity)}
        {renderItem('Authentication', status.authentication)}
      </div>

      {status.note && (
        <span className="text-[11px] font-mono text-slate-400 italic border-t sm:border-t-0 sm:border-l border-slate-800 pt-1.5 sm:pt-0 sm:pl-3">
          {status.note}
        </span>
      )}
    </div>
  );
}

import React from 'react';
import { Check, X, AlertTriangle, ArrowRight, Ban, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * ExperimentStepIndicator Component
 * Compact visual progress indicator showing the lifecycle:
 * Encrypt → Transmit → Verify → Decrypt
 */
export default function ExperimentStepIndicator({
  mode = 'normal',
  transmissionState = 'idle', // 'idle' | 'encrypting' | 'transmitting' | 'intercepting' | 'transmitting_to_bob' | 'authenticating' | 'decrypting' | 'success' | 'rejected' | 'error'
}) {
  // Determine step status based on mode and current state
  const isIdle = transmissionState === 'idle';
  const isEncrypting = transmissionState === 'encrypting';
  const isTransmitting = transmissionState === 'transmitting' || transmissionState === 'intercepting' || transmissionState === 'transmitting_to_bob';
  const isAuthenticating = transmissionState === 'authenticating';
  const isDecrypting = transmissionState === 'decrypting';
  const isSuccess = transmissionState === 'success';
  const isRejected = transmissionState === 'rejected';

  // Build steps based on experiment mode
  const getSteps = () => {
    // 1. Encrypt Step
    const step1 = {
      label: 'Encrypt',
      status: isIdle ? 'pending' : isEncrypting ? 'active' : 'done',
    };

    // 2. Channel/Transmission Step
    let step2 = {
      label: 'Transmit',
      status: isIdle || isEncrypting ? 'pending' : isTransmitting ? 'active' : 'done',
    };

    if (mode === 'intercept') {
      if (transmissionState === 'intercepting') {
        step2 = { label: 'Observed (Eve)', status: 'warn' };
      } else if (isTransmitting || isAuthenticating || isDecrypting || isSuccess) {
        step2 = { label: 'Observed & Transmitted', status: 'warn_done' };
      }
    } else if (mode === 'tamper') {
      if (transmissionState === 'intercepting') {
        step2 = { label: 'Modifying (Eve)', status: 'attack' };
      } else if (transmissionState === 'transmitting_to_bob') {
        step2 = { label: 'Modified & Forwarded', status: 'attack' };
      } else if (isAuthenticating || isRejected) {
        step2 = { label: 'Delivered (Tampered)', status: 'attack_done' };
      }
    } else if (mode === 'wrong_key') {
      if (isAuthenticating || isRejected) {
        step2 = { label: 'Delivered (Wrong Key)', status: 'warn_done' };
      }
    }

    // 3. Verification Step
    let step3 = {
      label: 'Verify Tag',
      status:
        isIdle || isEncrypting || isTransmitting
          ? 'pending'
          : isAuthenticating
          ? 'active'
          : isSuccess
          ? 'done'
          : isRejected
          ? 'failed'
          : 'done',
    };

    // 4. Decryption Step
    let step4 = {
      label: 'Decrypt',
      status:
        isIdle || isEncrypting || isTransmitting || isAuthenticating
          ? 'pending'
          : isDecrypting
          ? 'active'
          : isSuccess
          ? 'done'
          : isRejected
          ? 'blocked'
          : 'done',
    };

    return [step1, step2, step3, step4];
  };

  const steps = getSteps();

  const renderBadge = (step) => {
    if (step.status === 'active') {
      return (
        <span className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/60 text-cyan-300 shadow-cyan-glow">
          <Loader2 className="w-3 h-3 animate-spin text-cyan-400" />
          <span>{step.label}</span>
        </span>
      );
    }
    if (step.status === 'done') {
      return (
        <span className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950/50 border border-emerald-800/60 text-emerald-400">
          <Check className="w-3 h-3 text-emerald-400" />
          <span>{step.label}</span>
        </span>
      );
    }
    if (step.status === 'warn' || step.status === 'warn_done') {
      return (
        <span className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-amber-950/50 border border-amber-800/60 text-amber-300">
          <AlertTriangle className="w-3 h-3 text-amber-400" />
          <span>{step.label}</span>
        </span>
      );
    }
    if (step.status === 'attack' || step.status === 'attack_done') {
      return (
        <span className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-rose-950/60 border border-rose-700/60 text-rose-300">
          <AlertTriangle className="w-3 h-3 text-rose-400 animate-pulse" />
          <span>{step.label}</span>
        </span>
      );
    }
    if (step.status === 'failed') {
      return (
        <span className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-rose-950/80 border border-rose-600/80 text-rose-300 font-bold">
          <X className="w-3 h-3 text-rose-400" />
          <span>{step.label}</span>
        </span>
      );
    }
    if (step.status === 'blocked') {
      return (
        <span className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-500">
          <Ban className="w-3 h-3 text-slate-500" />
          <span>{step.label}</span>
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900/60 border border-slate-800/60 text-slate-500">
        <span>{step.label}</span>
      </span>
    );
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-950/60 border border-slate-800/70">
      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mr-1 hidden sm:inline">
        Flow:
      </span>
      {steps.map((step, idx) => (
        <React.Fragment key={idx}>
          {renderBadge(step)}
          {idx < steps.length - 1 && (
            <ArrowRight className="w-3 h-3 text-slate-600 flex-shrink-0" />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

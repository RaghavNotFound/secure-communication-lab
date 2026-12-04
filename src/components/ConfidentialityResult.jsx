import React from 'react';
import { ShieldCheck, Check, X, Info } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ConfidentialityResult({ isVisible = false }) {
  if (!isVisible) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl glass-panel p-5 sm:p-6 border border-emerald-500/40 bg-gradient-to-b from-emerald-950/20 to-slate-950/60 shadow-emerald-glow"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold font-mono tracking-wider text-white uppercase">
              Confidentiality Test
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Cryptographic evaluation of passive interception resistance
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/50 text-xs font-mono text-emerald-300 font-bold tracking-wider uppercase self-start sm:self-auto">
          <Check className="w-4 h-4 text-emerald-400" />
          Confidentiality Preserved
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs mb-4">
        {/* Eve intercepted */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
          <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block border-b border-slate-800/60 pb-1.5">
            Eve Intercepted
          </span>
          <ul className="space-y-1.5 text-slate-300 text-xs">
            <li className="flex items-center gap-2 text-emerald-400">
              <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>AES-GCM Ciphertext</span>
            </li>
            <li className="flex items-center gap-2 text-emerald-400">
              <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>Nonce / IV</span>
            </li>
            <li className="flex items-center gap-2 text-emerald-400">
              <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>Authentication Tag</span>
            </li>
          </ul>
        </div>

        {/* Eve obtained */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
          <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider block border-b border-slate-800/60 pb-1.5">
            Eve Obtained
          </span>
          <ul className="space-y-1.5 text-slate-300 text-xs">
            <li className="flex items-center gap-2 text-rose-400">
              <X className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
              <span>Secret Key</span>
            </li>
            <li className="flex items-center gap-2 text-rose-400">
              <X className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
              <span>Plaintext</span>
            </li>
          </ul>
        </div>

        {/* Bob obtained */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
          <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block border-b border-slate-800/60 pb-1.5">
            Bob Obtained
          </span>
          <ul className="space-y-1.5 text-slate-300 text-xs">
            <li className="flex items-center gap-2 text-emerald-400">
              <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>Original Plaintext</span>
            </li>
            <li className="flex items-center gap-2 text-emerald-400">
              <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>Authentication Tag Verified</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Explanation Banner */}
      <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-2.5 text-xs font-mono text-slate-300 leading-relaxed">
        <Info className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
        <p>
          <strong className="text-white">Explanation: </strong>
          The communication channel was observable, but the intercepted encrypted data did not directly reveal Alice's plaintext because Eve did not possess the AES secret key.
        </p>
      </div>
    </motion.section>
  );
}

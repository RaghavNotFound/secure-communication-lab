import React from 'react';
import { KeyRound, ShieldX, Key, Check, X, Info } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * WrongKeyResult Component
 * Displays the educational evaluation for the WRONG KEY experiment.
 * Demonstrates KEY DEPENDENCY in AES-GCM authenticated encryption.
 */
export default function WrongKeyResult({ isVisible = false }) {
  if (!isVisible) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl glass-panel p-5 sm:p-6 border border-rose-500/50 bg-gradient-to-b from-rose-950/20 to-slate-950/70 shadow-rose-glow"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-rose-950/80 border border-rose-500/50 flex items-center justify-center text-rose-400">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold font-mono tracking-wider text-white uppercase">
              Key Dependency Test
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Cryptographic evaluation of symmetric key mismatch rejection
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/80 border border-rose-500/60 text-xs font-mono text-rose-300 font-bold tracking-wider uppercase self-start sm:self-auto shadow-sm">
          <ShieldX className="w-4 h-4 text-rose-400" />
          Wrong Key Rejected • Message Not Decrypted
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs mb-4">
        {/* Key Analysis */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
          <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block border-b border-slate-800/60 pb-1.5">
            Key Variables
          </span>
          <ul className="space-y-1.5 text-slate-300 text-xs">
            <li className="flex items-center justify-between">
              <span className="text-slate-400">Encryption key:</span>
              <span className="text-cyan-400 font-bold">KEY A (Legitimate)</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-400">Decryption key:</span>
              <span className="text-rose-400 font-bold">KEY B (Independent)</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-400">Keys identical:</span>
              <span className="text-rose-400 font-bold">NO (KEY A ≠ KEY B)</span>
            </li>
          </ul>
        </div>

        {/* Wire Parameters Check */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
          <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block border-b border-slate-800/60 pb-1.5">
            Channel Data Integrity
          </span>
          <ul className="space-y-1.5 text-slate-300 text-xs">
            <li className="flex items-center justify-between">
              <span className="text-slate-400">Ciphertext modified:</span>
              <span className="text-emerald-400 font-semibold">NO (Intact)</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-400">Nonce modified:</span>
              <span className="text-emerald-400 font-semibold">NO (Intact)</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-400">Auth tag modified:</span>
              <span className="text-emerald-400 font-semibold">NO (Intact)</span>
            </li>
          </ul>
        </div>

        {/* Cryptographic Outcome */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
          <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider block border-b border-slate-800/60 pb-1.5">
            Cryptographic Outcome
          </span>
          <ul className="space-y-1.5 text-slate-300 text-xs">
            <li className="flex items-center justify-between">
              <span className="text-slate-400">Authentication:</span>
              <span className="text-rose-400 font-bold">FAILED</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-400">Plaintext released:</span>
              <span className="text-rose-400 font-bold">NO (Zero Exposure)</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-400">Operation result:</span>
              <span className="text-rose-400 font-bold">REJECTED</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Explanation Banner */}
      <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-start gap-2.5 text-xs font-mono text-slate-300 leading-relaxed">
        <Info className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
        <p>
          <strong className="text-white">Explanation: </strong>
          AES-GCM authenticated decryption requires the correct secret key. Although the ciphertext, nonce and authentication tag were unchanged, attempting decryption with an independent AES-256 key caused authentication to fail and the message was rejected.
        </p>
      </div>
    </motion.section>
  );
}

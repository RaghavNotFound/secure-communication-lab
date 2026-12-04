import React from 'react';
import { Eye, ShieldAlert, Lock, Key, Hash, FileX, AlertTriangle, Radio, Zap, ArrowDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * EveAttacker Component
 * Represents network adversary Eve:
 * - Passive Observer in 'intercept' mode
 * - Active Attacker (Man-In-The-Middle) in 'tamper' mode
 */
export default function EveAttacker({
  isActive = false,
  mode = 'intercept', // 'intercept' | 'tamper'
  isObserving = false,
  hasObserved = false,
  capturedData = {
    ciphertextHex: '',
    tamperedCiphertextHex: '',
    originalByteHex: '',
    tamperedByteHex: '',
    byteIndex: 0,
    operation: 'Bit flip: XOR 0x01',
    nonceHex: '',
    authTagHex: '',
  },
}) {
  if (!isActive) return null;

  const isTamperMode = mode === 'tamper';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ duration: 0.35 }}
      className={`rounded-2xl glass-panel p-5 sm:p-6 border transition-all duration-300 shadow-2xl ${
        isObserving
          ? isTamperMode
            ? 'border-rose-500/70 shadow-rose-500/20 bg-rose-950/20'
            : 'border-amber-500/70 shadow-amber-500/20 bg-amber-950/20'
          : hasObserved
          ? isTamperMode
            ? 'border-rose-500/40 shadow-rose-500/10'
            : 'border-amber-500/40 shadow-lg'
          : 'border-slate-800/90'
      }`}
    >
      {/* Header Info */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800/80">
        <div className="flex items-center space-x-3">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center border shadow-md transition-colors ${
              isObserving
                ? isTamperMode
                  ? 'bg-rose-950/80 border-rose-400 text-rose-300 animate-pulse'
                  : 'bg-amber-950/80 border-amber-400 text-amber-300 animate-pulse'
                : hasObserved
                ? isTamperMode
                  ? 'bg-rose-950/40 border-rose-500/40 text-rose-400'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-400'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            {isTamperMode ? <Zap className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold tracking-wider text-white font-mono">
                EVE
              </h2>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold uppercase ${
                  isTamperMode
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}
              >
                {isTamperMode ? 'Active Attacker' : 'Passive Observer'}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5 flex items-center gap-1.5">
              {isTamperMode ? (
                <>
                  <Zap className="w-3 h-3 text-rose-400" />
                  <span>Man-In-The-Middle (MitM) • Ciphertext Manipulation</span>
                </>
              ) : (
                <>
                  <Radio className="w-3 h-3 text-amber-400" />
                  <span>Network Tap • Non-Invasive Sniffer</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Live Eve Status Badge */}
        <div className="flex items-center">
          {isObserving ? (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-mono shadow-sm animate-pulse ${
                isTamperMode
                  ? 'bg-rose-950/90 border-rose-500/60 text-rose-300'
                  : 'bg-amber-950/90 border-amber-500/60 text-amber-300'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full animate-ping ${
                  isTamperMode ? 'bg-rose-400' : 'bg-amber-400'
                }`}
              ></span>
              {isTamperMode ? 'Tampering with Ciphertext Bytes...' : 'Encrypted Packet Observed'}
            </span>
          ) : hasObserved ? (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-mono ${
                isTamperMode
                  ? 'bg-rose-950/50 border-rose-700/60 text-rose-400'
                  : 'bg-amber-950/50 border-amber-700/60 text-amber-400'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isTamperMode ? 'bg-rose-400' : 'bg-amber-400'
                }`}
              ></span>
              {isTamperMode ? 'Modified Packet Forwarded to Bob' : 'Ciphertext Captured'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-pulse"></span>
              {isTamperMode ? 'Awaiting packet to alter...' : 'Monitoring insecure channel...'}
            </span>
          )}
        </div>
      </div>

      {/* Content for TAMPER MODE */}
      {isTamperMode ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1.5 text-rose-300 font-semibold">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              Active Byte-Level Manipulation (In-Transit Tampering)
            </span>
            <span className="text-[11px] text-slate-500 font-mono">
              Target: Byte {capturedData.byteIndex || 0}
            </span>
          </div>

          {/* Before & After Ciphertext Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Original Ciphertext */}
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5 text-cyan-400" />
                  Original Ciphertext (from Alice)
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/50 text-cyan-400 border border-cyan-800/60">
                  Pre-Tamper
                </span>
              </div>
              <div className="font-mono text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded border border-slate-800/60 break-all select-all min-h-[42px] leading-relaxed">
                {hasObserved && capturedData.ciphertextHex ? (
                  <>
                    <span className="text-cyan-400 font-bold bg-cyan-950/60 px-1 py-0.5 rounded border border-cyan-700/50">
                      0x{capturedData.originalByteHex || capturedData.ciphertextHex.slice(0, 2)}
                    </span>
                    <span>{capturedData.ciphertextHex.slice(2)}</span>
                  </>
                ) : (
                  '--'
                )}
              </div>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block">
                Genuine encrypted payload prior to adversarial interception
              </span>
            </div>

            {/* Tampered Ciphertext */}
            <div className="bg-slate-950/80 border border-rose-900/40 rounded-xl p-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-mono text-rose-300 flex items-center gap-1.5 font-semibold">
                  <Zap className="w-3.5 h-3.5 text-rose-400" />
                  Tampered Ciphertext (Forwarded to Bob)
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-700/60 font-bold">
                  MODIFIED BYTE 0
                </span>
              </div>
              <div className="font-mono text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded border border-rose-900/50 break-all select-all min-h-[42px] leading-relaxed">
                {hasObserved && capturedData.tamperedCiphertextHex ? (
                  <>
                    <span className="text-rose-400 font-bold bg-rose-950/90 px-1 py-0.5 rounded border border-rose-600/80 ring-2 ring-rose-500/40 animate-pulse">
                      0x{capturedData.tamperedByteHex || capturedData.tamperedCiphertextHex.slice(0, 2)}
                    </span>
                    <span>{capturedData.tamperedCiphertextHex.slice(2)}</span>
                  </>
                ) : (
                  '--'
                )}
              </div>
              <span className="text-[10px] text-rose-400/80 font-mono mt-1 block">
                Byte 0 altered via {capturedData.operation || 'Bit flip: XOR 0x01'}
              </span>
            </div>
          </div>

          {/* Tamper Parameters: Nonce, Auth Tag, Operation */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-2.5">
              <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                <Key className="w-3 h-3 text-cyan-400" /> Nonce / IV
              </span>
              <div className="mt-1 font-mono text-xs text-slate-200 bg-slate-900/60 p-1.5 rounded truncate">
                {hasObserved && capturedData.nonceHex ? `0x${capturedData.nonceHex}` : '--'}
              </div>
              <span className="text-[9px] text-emerald-400 font-mono mt-0.5 block">UNCHANGED</span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-2.5">
              <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                <Lock className="w-3 h-3 text-cyan-400" /> Authentication Tag
              </span>
              <div className="mt-1 font-mono text-xs text-slate-200 bg-slate-900/60 p-1.5 rounded truncate">
                {hasObserved && capturedData.authTagHex ? `0x${capturedData.authTagHex}` : '--'}
              </div>
              <span className="text-[9px] text-emerald-400 font-mono mt-0.5 block">ORIGINAL TAG RETAINED</span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-2.5">
              <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                <Zap className="w-3 h-3 text-rose-400" /> Tamper Operation
              </span>
              <div className="mt-1 font-mono text-xs text-rose-300 bg-slate-900/60 p-1.5 rounded truncate font-semibold">
                {capturedData.operation || 'Bit flip: XOR 0x01'}
              </div>
              <span className="text-[9px] text-rose-400 font-mono mt-0.5 block">TARGET: BYTE 0</span>
            </div>
          </div>

          {/* Confidentiality Protected Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-rose-950/20 border border-rose-900/40 rounded-xl p-2.5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono text-slate-300 flex items-center gap-1.5">
                  <FileX className="w-3.5 h-3.5 text-rose-400" />
                  Plaintext (Alice's Message)
                </span>
                <p className="text-[10px] text-slate-500 font-mono">
                  Eve modifies ciphertext without knowing plaintext
                </p>
              </div>
              <span className="px-2 py-0.5 rounded bg-rose-950/80 border border-rose-800/60 text-rose-400 font-mono text-xs font-bold">
                [ NOT VISIBLE ]
              </span>
            </div>

            <div className="bg-rose-950/20 border border-rose-900/40 rounded-xl p-2.5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono text-slate-300 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-rose-400" />
                  AES-256 Symmetric Key
                </span>
                <p className="text-[10px] text-slate-500 font-mono">
                  Secret key held only by legitimate nodes
                </p>
              </div>
              <span className="px-2 py-0.5 rounded bg-rose-950/80 border border-rose-800/60 text-rose-400 font-mono text-xs font-bold">
                [ NOT AVAILABLE ]
              </span>
            </div>
          </div>

          {/* Technical Takeaway Footer */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono border-t border-slate-800/80">
            <div className="flex items-center gap-2 text-rose-300">
              <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span className="font-semibold">Modified packet forwarded to Bob</span>
            </div>
            <span className="text-slate-400 text-[11px]">
              Eve modifies ciphertext without knowing the plaintext or secret key
            </span>
          </div>
        </div>
      ) : (
        /* Content for PASSIVE INTERCEPT MODE */
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1.5 text-slate-300">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              Adversary Captured Data (Sniffed Buffer)
            </span>
            <span className="text-[11px] text-slate-500 font-mono">
              {hasObserved ? 'Payload Intercepted' : 'Waiting for packets'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex flex-col justify-between">
              <span className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Hash className="w-3 h-3 text-cyan-400" /> Ciphertext
                </span>
                <span className="text-[9px] text-emerald-400 font-mono">VISIBLE</span>
              </span>
              <div className="mt-1 font-mono text-xs text-slate-200 bg-slate-900/60 px-2 py-1.5 rounded border border-slate-800/60 break-all select-all min-h-[32px] flex items-center">
                {hasObserved && capturedData.ciphertextHex
                  ? `0x${capturedData.ciphertextHex}`
                  : '--'}
              </div>
              <span className="text-[10px] text-slate-500 font-mono mt-1">
                Encrypted bits flowing across wire
              </span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex flex-col justify-between">
              <span className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Key className="w-3 h-3 text-cyan-400" /> Nonce / IV (96-bit)
                </span>
                <span className="text-[9px] text-emerald-400 font-mono">VISIBLE</span>
              </span>
              <div className="mt-1 font-mono text-xs text-slate-200 bg-slate-900/60 px-2 py-1.5 rounded border border-slate-800/60 break-all select-all min-h-[32px] flex items-center">
                {hasObserved && capturedData.nonceHex
                  ? `0x${capturedData.nonceHex}`
                  : '--'}
              </div>
              <span className="text-[10px] text-slate-500 font-mono mt-1">
                Transmitted in plain along with packet
              </span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex flex-col justify-between">
              <span className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Lock className="w-3 h-3 text-cyan-400" /> Auth Tag (128-bit)
                </span>
                <span className="text-[9px] text-emerald-400 font-mono">VISIBLE</span>
              </span>
              <div className="mt-1 font-mono text-xs text-slate-200 bg-slate-900/60 px-2 py-1.5 rounded border border-slate-800/60 break-all select-all min-h-[32px] flex items-center">
                {hasObserved && capturedData.authTagHex
                  ? `0x${capturedData.authTagHex}`
                  : '--'}
              </div>
              <span className="text-[10px] text-slate-500 font-mono mt-1">
                128-bit AES-GCM Authentication Tag
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="bg-rose-950/20 border border-rose-900/40 rounded-xl p-3 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono text-slate-300 flex items-center gap-1.5">
                  <FileX className="w-3.5 h-3.5 text-rose-400" />
                  Plaintext (Alice's Message)
                </span>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                  Cannot be recovered without secret key
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-rose-950/80 border border-rose-800/60 text-rose-400 font-mono text-xs font-bold tracking-wider">
                [ NOT VISIBLE ]
              </span>
            </div>

            <div className="bg-rose-950/20 border border-rose-900/40 rounded-xl p-3 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono text-slate-300 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-rose-400" />
                  AES-256 Symmetric Key
                </span>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                  Pre-shared strictly between Alice and Bob
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-rose-950/80 border border-rose-800/60 text-rose-400 font-mono text-xs font-bold tracking-wider">
                [ NOT AVAILABLE ]
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono border-t border-slate-800/80">
            <div className="flex items-center gap-2 text-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span className="font-semibold">Unable to read protected message</span>
            </div>
            <span className="text-slate-400 text-[11px]">
              Intercepted ciphertext does not reveal the protected plaintext without the secret key.
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );
}

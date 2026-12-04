import React from 'react';
import {
  User,
  Send,
  ShieldCheck,
  Lock,
  Terminal,
  Radio,
  CheckCircle,
  AlertCircle,
  Loader2,
  ShieldX,
  XCircle,
  KeyRound,
  Key,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ParticipantCard({
  name,
  role,
  isSender = false,
  message,
  onMessageChange,
  onSend,
  receivedMessage = 'Waiting for secure message...',
  transmissionState = 'idle', // 'idle' | 'encrypting' | 'transmitting' | 'intercepting' | 'transmitting_to_bob' | 'authenticating' | 'decrypting' | 'success' | 'verification-failed' | 'rejected' | 'error'
  errorMessage = null,
  isTamperRejected = false,
  isWrongKeyRejected = false,
  isWrongKeyAttempting = false,
}) {
  const isAlice = name.toUpperCase() === 'ALICE';
  const isBusy =
    transmissionState !== 'idle' &&
    transmissionState !== 'success' &&
    transmissionState !== 'rejected' &&
    transmissionState !== 'verification-failed' &&
    transmissionState !== 'error';

  const isFailed =
    transmissionState === 'rejected' ||
    transmissionState === 'verification-failed' ||
    isTamperRejected ||
    isWrongKeyRejected;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`relative rounded-2xl glass-panel p-5 sm:p-6 flex flex-col justify-between h-full border transition-all duration-300 shadow-xl ${
        isAlice
          ? transmissionState === 'encrypting'
            ? 'border-cyan-400/80 shadow-cyan-glow'
            : 'border-cyan-500/20 hover:border-cyan-500/40'
          : isFailed
          ? 'border-rose-500/80 shadow-rose-glow bg-rose-950/10'
          : isWrongKeyAttempting
          ? 'border-amber-500/80 shadow-amber-500/20'
          : transmissionState === 'success'
          ? 'border-emerald-500/50 shadow-emerald-glow'
          : transmissionState === 'authenticating' || transmissionState === 'decrypting'
          ? 'border-amber-500/40'
          : 'border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Top Participant Meta */}
      <div>
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800/80">
          <div className="flex items-center space-x-3">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center border shadow-md transition-colors ${
                isAlice
                  ? transmissionState === 'encrypting'
                    ? 'bg-cyan-900/60 border-cyan-400 text-cyan-300 shadow-cyan-glow'
                    : 'bg-cyan-950/40 border-cyan-500/30 text-cyan-400'
                  : isFailed
                  ? 'bg-rose-950/80 border-rose-500 text-rose-300 shadow-rose-glow animate-pulse'
                  : isWrongKeyAttempting
                  ? 'bg-amber-950/80 border-amber-400 text-amber-300 animate-pulse'
                  : transmissionState === 'success'
                  ? 'bg-emerald-950/60 border-emerald-400 text-emerald-300 shadow-emerald-glow'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {isFailed ? (
                <ShieldX className="w-6 h-6" />
              ) : isWrongKeyAttempting ? (
                <KeyRound className="w-6 h-6" />
              ) : (
                <User className="w-6 h-6" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold tracking-wider text-white font-mono">
                  {name.toUpperCase()}
                </h2>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold uppercase tracking-wider ${
                    isAlice
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                      : isFailed
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  }`}
                >
                  {role}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5 flex items-center gap-1">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isAlice ? 'bg-cyan-400' : isFailed ? 'bg-rose-500' : 'bg-emerald-400'
                  }`}
                ></span>
                Node ID: {isAlice ? 'NODE-ALICE-01' : 'NODE-BOB-02'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 text-xs text-slate-500 font-mono">
            {isSender ? (
              <span className="flex items-center gap-1 text-cyan-400/90 bg-cyan-950/50 px-2.5 py-1 rounded border border-cyan-900/60 text-[11px]">
                <Key className="w-3 h-3" /> Key A (Session)
              </span>
            ) : isWrongKeyRejected || isWrongKeyAttempting ? (
              <span className="flex items-center gap-1 text-rose-400 bg-rose-950/60 px-2.5 py-1 rounded border border-rose-800/60 text-[11px] font-bold">
                <KeyRound className="w-3 h-3 text-rose-400" /> Key B (Mismatched)
              </span>
            ) : (
              <span
                className={`flex items-center gap-1 px-2.5 py-1 rounded border text-[11px] ${
                  isFailed
                    ? 'text-rose-400/90 bg-rose-950/50 border-rose-900/60'
                    : 'text-emerald-400/90 bg-emerald-950/50 border-emerald-900/60'
                }`}
              >
                <ShieldCheck className="w-3 h-3" /> Key A (Shared)
              </span>
            )}
          </div>
        </div>

        {/* Content Body */}
        {isSender ? (
          /* Alice Sender Input */
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <label htmlFor="alice-message" className="flex items-center gap-1.5 text-slate-300">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                Plaintext Message (Payload)
              </label>
              <span className="text-[11px] text-slate-500">
                {message?.length || 0} chars
              </span>
            </div>

            <div className="relative">
              <textarea
                id="alice-message"
                rows={4}
                disabled={isBusy}
                value={message}
                onChange={(e) => onMessageChange?.(e.target.value)}
                placeholder="Enter confidential plaintext message to transmit..."
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 transition-all font-mono resize-none leading-relaxed disabled:opacity-60"
              />

              {/* Encrypting overlay indicator */}
              <AnimatePresence>
                {transmissionState === 'encrypting' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-slate-950/90 rounded-xl border border-cyan-500/60 backdrop-blur-sm flex flex-col items-center justify-center p-3 text-cyan-400 shadow-cyan-glow"
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <Lock className="w-5 h-5 animate-bounce" />
                      <span className="text-xs font-mono font-bold tracking-wider uppercase text-cyan-300">
                        Encrypting Plaintext...
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-400 text-center">
                      Computing AES-GCM ciphertext & 128-bit authentication tag
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {errorMessage && (
              <p className="text-xs text-rose-400 font-mono flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errorMessage}
              </p>
            )}
          </div>
        ) : (
          /* Bob Receiver Output */
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 text-slate-300">
                <Terminal
                  className={`w-3.5 h-3.5 ${isFailed ? 'text-rose-400' : 'text-emerald-400'}`}
                />
                Receiver Buffer
              </span>
              <span className="text-[11px] text-slate-500">Decryption Output</span>
            </div>

            <div className="relative min-h-[120px] bg-slate-950/90 border border-slate-800/90 rounded-xl p-3.5 font-mono text-sm flex flex-col justify-center items-start overflow-hidden">
              {/* Authenticating state */}
              {transmissionState === 'authenticating' && (
                <div className="space-y-1.5 w-full">
                  <div className="flex items-center gap-2.5 text-amber-400 text-xs">
                    <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                    <span className="font-semibold tracking-wider uppercase">
                      {isWrongKeyAttempting
                        ? 'Attempting Decryption with Key B...'
                        : 'Verifying Authentication Tag...'}
                    </span>
                  </div>
                  {isWrongKeyAttempting && (
                    <div className="p-1.5 rounded bg-amber-950/40 border border-amber-800/50 text-[10px] text-amber-300 flex items-center justify-between">
                      <span>Alice: KEY A 🔑</span>
                      <span className="font-bold text-rose-400">≠</span>
                      <span>Bob: KEY B 🔑</span>
                    </div>
                  )}
                </div>
              )}

              {/* Decrypting state */}
              {transmissionState === 'decrypting' && (
                <div className="flex items-center gap-2.5 text-cyan-400 text-xs">
                  <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                  <span className="font-semibold tracking-wider uppercase">
                    Tag Verified • Decrypting Plaintext...
                  </span>
                </div>
              )}

              {/* Idle or Waiting */}
              {(transmissionState === 'idle' ||
                transmissionState === 'encrypting' ||
                transmissionState === 'transmitting' ||
                transmissionState === 'intercepting' ||
                transmissionState === 'transmitting_to_bob') &&
                !isFailed &&
                receivedMessage === 'Waiting for secure message...' && (
                  <div className="flex items-center gap-2 text-slate-500 italic text-xs sm:text-sm">
                    <span className="w-2 h-2 rounded-full bg-slate-600 animate-pulse"></span>
                    <span>{receivedMessage}</span>
                  </div>
                )}

              {/* WRONG KEY FAILURE STATE */}
              {isWrongKeyRejected && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                      <XCircle className="w-3.5 h-3.5 text-rose-400" />
                      AUTHENTICATION FAILED
                    </span>
                    <span className="text-[10px] text-rose-400 font-mono font-bold">
                      INCORRECT KEY B
                    </span>
                  </div>

                  {/* Conceptual Key Comparison Visualization */}
                  <div className="bg-rose-950/40 border border-rose-900/60 rounded p-2 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono pb-1 border-b border-rose-900/50">
                      <span className="text-cyan-400 font-semibold">Alice Key: KEY A 🔑</span>
                      <span className="font-bold text-rose-400 text-sm">≠</span>
                      <span className="text-rose-400 font-semibold">Bob Key: KEY B 🔑</span>
                    </div>

                    <div className="pt-1 flex items-center justify-between">
                      <p className="text-rose-300 font-bold font-mono text-xs tracking-wider flex items-center gap-1">
                        <ShieldX className="w-3.5 h-3.5 text-rose-400" />
                        DECRYPTION FAILED
                      </p>
                      <p className="text-rose-400 font-mono text-[11px] font-bold">
                        MESSAGE REJECTED
                      </p>
                    </div>

                    <p className="text-[10px] text-slate-400 font-mono pt-1">
                      Web Crypto rejected operation. Zero plaintext produced.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* TAMPER FAILURE STATE */}
              {isTamperRejected && !isWrongKeyRejected && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                      <XCircle className="w-3.5 h-3.5 text-rose-400" />
                      AUTHENTICATION FAILED
                    </span>
                    <span className="text-[10px] text-rose-400 font-mono font-bold">
                      TAG MISMATCH
                    </span>
                  </div>

                  <div className="bg-rose-950/40 border border-rose-900/60 rounded p-2.5 space-y-1">
                    <p className="text-rose-300 font-bold font-mono text-xs tracking-wider flex items-center gap-1.5">
                      <ShieldX className="w-4 h-4 text-rose-400" />
                      TAMPERING DETECTED
                    </p>
                    <p className="text-rose-400/90 font-mono text-[11px] font-semibold tracking-wide">
                      MESSAGE REJECTED
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono pt-1 border-t border-rose-900/40">
                      Unauthenticated ciphertext discarded. Zero plaintext released.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Successful Decryption Display */}
              {transmissionState === 'success' && !isFailed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      <CheckCircle className="w-3 h-3 text-emerald-400" />
                      Authenticated & Decrypted
                    </span>
                    <span className="text-[10px] text-emerald-500/80 font-mono">
                      Authentication Tag Verified
                    </span>
                  </div>
                  <p className="text-emerald-300 font-mono text-sm break-all leading-relaxed bg-emerald-950/20 p-2 rounded border border-emerald-900/40 select-all">
                    {receivedMessage}
                  </p>
                </motion.div>
              )}

              {/* Existing message display if idle after a successful previous transmission */}
              {transmissionState === 'idle' &&
                !isFailed &&
                receivedMessage !== 'Waiting for secure message...' && (
                  <div className="w-full space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-800/40">
                        <CheckCircle className="w-3 h-3 text-emerald-400" />
                        Authenticated & Decrypted
                      </span>
                    </div>
                    <p className="text-emerald-300 font-mono text-sm break-all leading-relaxed bg-emerald-950/20 p-2 rounded border border-emerald-900/40 select-all">
                      {receivedMessage}
                    </p>
                  </div>
                )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Area */}
      <div className="mt-5 pt-4 border-t border-slate-800/60">
        {isSender ? (
          <motion.button
            whileHover={!isBusy ? { scale: 1.01 } : {}}
            whileTap={!isBusy ? { scale: 0.99 } : {}}
            disabled={isBusy}
            onClick={onSend}
            className={`w-full py-2.5 px-4 rounded-xl font-mono text-sm font-semibold tracking-wide flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
              isBusy
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-slate-950 shadow-lg shadow-cyan-950/50 hover:shadow-cyan-500/20'
            }`}
          >
            {isBusy ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  {transmissionState === 'encrypting'
                    ? 'Encrypting...'
                    : transmissionState === 'transmitting' ||
                      transmissionState === 'intercepting' ||
                      transmissionState === 'transmitting_to_bob'
                    ? 'Transmitting...'
                    : 'Verifying Key...'}
                </span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send Securely</span>
              </>
            )}
          </motion.button>
        ) : (
          <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800/80 text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1.5">
              <Radio
                className={`w-3.5 h-3.5 ${isFailed ? 'text-rose-400' : 'text-emerald-400'}`}
              />
              Listener Status
            </span>
            <span
              className={
                isFailed
                  ? 'text-rose-400 font-medium'
                  : 'text-emerald-400 font-medium'
              }
            >
              {isWrongKeyRejected
                ? 'Key B Decryption Rejected'
                : isTamperRejected
                ? 'Tag Mismatch Rejected'
                : 'Active (Port 8443)'}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

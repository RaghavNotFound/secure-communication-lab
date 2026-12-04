import React from 'react';
import { Lock, ArrowRight, Eye, Zap, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * AnimatedPacket Component
 * Supports:
 * - Normal mode: continuous cyan transit
 * - Intercept mode: pause at center for passive sniffing
 * - Tamper mode: pause at center, visual transition to tampered state, continue as modified packet
 * 
 * @param {Object} props
 * @param {string} props.ciphertextHex - Hexadecimal ciphertext
 * @param {string} props.tamperedCiphertextHex - Hexadecimal tampered ciphertext
 * @param {string} props.authTagHex - Hexadecimal authentication tag
 * @param {Function} [props.onAnimationComplete] - Callback when packet finishes transit
 * @param {string} [props.mode='normal'] - 'normal' | 'intercept' | 'tamper'
 */
export default function AnimatedPacket({
  ciphertextHex = '',
  tamperedCiphertextHex = '',
  authTagHex = '',
  onAnimationComplete,
  mode = 'normal',
}) {
  const isInterceptMode = mode === 'intercept';
  const isTamperMode = mode === 'tamper';
  const hasPause = isInterceptMode || isTamperMode;

  const displayCipher = isTamperMode && tamperedCiphertextHex ? tamperedCiphertextHex : ciphertextHex;
  const shortCipher = displayCipher
    ? `0x${displayCipher.slice(0, 8)}...${displayCipher.slice(-4)}`
    : '0x3F8A...E41B';

  // In pause modes:
  // Total ~3.2s:
  // 0 - 1.0s (0 to 0.32): Alice -> Center (Eve)
  // 1.0s - 2.2s (0.32 to 0.68): Paused at Center (Eve observation or byte tamper)
  // 2.2s - 3.2s (0.68 to 1.0): Center -> Bob
  const keyframesX = hasPause
    ? ['-10%', '5%', '44%', '44%', '95%', '110%']
    : ['-10%', '5%', '50%', '95%', '110%'];

  const keyframesTimes = hasPause
    ? [0, 0.12, 0.32, 0.68, 0.9, 1]
    : [0, 0.15, 0.5, 0.88, 1];

  const duration = hasPause ? 3.2 : 1.8;

  return (
    <div className="relative w-full h-16 flex items-center overflow-hidden px-2 pointer-events-none">
      <motion.div
        initial={{ x: '-15%', opacity: 0, scale: 0.8 }}
        animate={{
          x: keyframesX,
          opacity: [0, 1, 1, 1, 1, 0].slice(0, keyframesX.length),
          scale: [0.85, 1, 1.02, 1.02, 1, 0.85].slice(0, keyframesX.length),
        }}
        transition={{
          duration: duration,
          ease: 'easeInOut',
          times: keyframesTimes,
        }}
        onAnimationComplete={onAnimationComplete}
        className={`absolute left-0 z-30 flex items-center gap-2.5 px-3.5 py-2 rounded-xl backdrop-blur-md transition-colors ${
          isTamperMode
            ? 'bg-slate-900/95 border border-rose-500/80 shadow-rose-500/30 shadow-lg'
            : isInterceptMode
            ? 'bg-slate-900/95 border border-amber-400/70 shadow-amber-500/20 shadow-lg'
            : 'bg-slate-900/95 border border-cyan-400/60 shadow-cyan-glow'
        }`}
      >
        {/* Animated Icon */}
        <div
          className={`relative flex items-center justify-center w-7 h-7 rounded-lg border ${
            isTamperMode
              ? 'bg-rose-950/80 border-rose-500/60 text-rose-400'
              : isInterceptMode
              ? 'bg-amber-950/80 border-amber-500/50 text-amber-400'
              : 'bg-cyan-950/80 border-cyan-500/40 text-cyan-400'
          }`}
        >
          {isTamperMode ? (
            <Zap className="w-3.5 h-3.5 animate-pulse text-rose-400" />
          ) : isInterceptMode ? (
            <Eye className="w-3.5 h-3.5 animate-pulse text-amber-400" />
          ) : (
            <Lock className="w-3.5 h-3.5 text-cyan-400" />
          )}
          <span
            className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full animate-ping ${
              isTamperMode ? 'bg-rose-500' : isInterceptMode ? 'bg-amber-400' : 'bg-cyan-400'
            }`}
          ></span>
        </div>

        {/* Packet Information */}
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span
              className={`text-[10px] font-mono font-bold tracking-wider uppercase ${
                isTamperMode
                  ? 'text-rose-300'
                  : isInterceptMode
                  ? 'text-amber-300'
                  : 'text-cyan-300'
              }`}
            >
              {isTamperMode ? 'Tampered Packet' : 'AES-GCM Packet'}
            </span>
            <span
              className={`text-[9px] font-mono px-1.5 py-0.2 rounded border ${
                isTamperMode
                  ? 'bg-rose-500/20 text-rose-200 border-rose-500/40 font-bold'
                  : isInterceptMode
                  ? 'bg-amber-500/20 text-amber-200 border-amber-500/30'
                  : 'bg-cyan-500/20 text-cyan-200 border-cyan-500/30'
              }`}
            >
              {isTamperMode ? 'BYTE 0 MODIFIED' : '128-bit TAG'}
            </span>
          </div>

          <div className="flex items-center gap-1 mt-0.5">
            <span
              className={`text-[11px] font-mono font-semibold tracking-wider ${
                isTamperMode ? 'text-rose-200' : 'text-slate-200'
              }`}
            >
              {shortCipher}
            </span>
            <ArrowRight
              className={`w-3 h-3 animate-pulse ${
                isTamperMode
                  ? 'text-rose-400'
                  : isInterceptMode
                  ? 'text-amber-400'
                  : 'text-cyan-400'
              }`}
            />
          </div>
        </div>

        {/* Trailing glow effect */}
        <div
          className={`absolute -inset-0.5 rounded-xl -z-10 blur-sm ${
            isTamperMode
              ? 'bg-rose-500/20'
              : isInterceptMode
              ? 'bg-amber-500/15'
              : 'bg-cyan-500/10'
          }`}
        ></div>
      </motion.div>
    </div>
  );
}

import React from 'react';
import { Globe, AlertTriangle, ShieldAlert, Wifi, Activity, Radio, Eye, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import AnimatedPacket from './AnimatedPacket';

export default function NetworkChannel({
  transmissionState = 'idle',
  selectedMode = 'normal',
  ciphertextHex = '',
  tamperedCiphertextHex = '',
  authTagHex = '',
  isObserving = false,
  onPacketArrived,
}) {
  const isInterceptMode = selectedMode === 'intercept';
  const isTamperMode = selectedMode === 'tamper';
  const isTransmitting =
    transmissionState === 'transmitting' ||
    transmissionState === 'intercepting' ||
    transmissionState === 'transmitting_to_bob';
  const isEncrypting = transmissionState === 'encrypting';
  const isAuthenticating =
    transmissionState === 'authenticating' || transmissionState === 'decrypting';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className={`relative rounded-2xl glass-panel p-5 sm:p-6 flex flex-col justify-between h-full border transition-all shadow-xl ${
        isObserving
          ? isTamperMode
            ? 'border-rose-500/70 shadow-rose-500/20'
            : 'border-amber-500/60 shadow-amber-500/20'
          : isTransmitting
          ? isTamperMode
            ? 'border-rose-500/50 shadow-rose-500/20'
            : 'border-cyan-500/40 shadow-cyan-glow'
          : isTamperMode
          ? 'border-rose-900/50 hover:border-rose-700/60'
          : isInterceptMode
          ? 'border-amber-900/50 hover:border-amber-700/60'
          : 'border-slate-800 hover:border-slate-700/80'
      }`}
    >
      {/* Header Info */}
      <div>
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800/80">
          <div className="flex items-center space-x-3">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-colors ${
                isObserving
                  ? isTamperMode
                    ? 'bg-rose-950/80 border-rose-500/60 text-rose-300 animate-pulse'
                    : 'bg-amber-950/80 border-amber-500/60 text-amber-300 animate-pulse'
                  : isTransmitting
                  ? isTamperMode
                    ? 'bg-rose-950/70 border-rose-500/50 text-rose-300'
                    : 'bg-cyan-950/70 border-cyan-500/50 text-cyan-400'
                  : isTamperMode
                  ? 'bg-rose-950/30 border-rose-800/50 text-rose-400'
                  : isInterceptMode
                  ? 'bg-amber-950/30 border-amber-800/50 text-amber-400'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {isTamperMode ? <Zap className="w-6 h-6" /> : <Globe className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold tracking-wider text-white font-mono">
                  INSECURE NETWORK
                </h2>
                {isTamperMode ? (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded font-semibold uppercase bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">
                    Active Attack Mode
                  </span>
                ) : isInterceptMode ? (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded font-semibold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                    Passive Tap Active
                  </span>
                ) : (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded font-semibold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    Untrusted Medium
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5 flex items-center gap-1">
                {isTamperMode ? (
                  <>
                    <Zap className="w-3 h-3 text-rose-400" />
                    <span>Eve Active Attacker (Man-In-The-Middle)</span>
                  </>
                ) : isInterceptMode ? (
                  <>
                    <Eye className="w-3 h-3 text-amber-400" />
                    <span>Eve Passive Observer Tapping Channel</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3 h-3 text-amber-400" />
                    <span>Public Internet / Hostile Channel</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-slate-500 bg-slate-900/60 px-2.5 py-1 rounded border border-slate-800">
            <Wifi className="w-3.5 h-3.5 text-slate-400" />
            <span>MTU: 1500</span>
          </div>
        </div>

        {/* Central Communication Path Area */}
        <div className="py-2">
          <div className="relative w-full rounded-xl bg-slate-950/80 border border-slate-800/90 p-4 sm:p-5 flex flex-col items-center justify-center min-h-[145px] cyber-grid overflow-hidden">
            {/* Background radar accent */}
            <div
              className={`absolute inset-0 bg-gradient-to-b from-transparent pointer-events-none ${
                isTamperMode
                  ? 'via-rose-500/[0.04]'
                  : isInterceptMode
                  ? 'via-amber-500/[0.04]'
                  : 'via-cyan-500/[0.03]'
              } to-transparent`}
            ></div>

            {/* Wireline representation */}
            <div className="w-full flex items-center justify-between relative z-10 px-2 mb-2">
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-mono text-cyan-400 font-bold mb-1">TX</span>
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isEncrypting || isTransmitting
                      ? 'bg-cyan-400 shadow-cyan-glow ring-2 ring-cyan-400/50 animate-pulse'
                      : 'bg-cyan-600'
                  }`}
                ></span>
              </div>

              {/* Communication wire with dashed flow */}
              <div className="flex-1 mx-3 relative flex items-center">
                <div
                  className={`w-full border-t border-dashed transition-colors duration-300 ${
                    isObserving
                      ? isTamperMode
                        ? 'border-rose-400/80'
                        : 'border-amber-400/80'
                      : isTransmitting
                      ? isTamperMode
                        ? 'border-rose-400/60'
                        : 'border-cyan-400/60'
                      : 'border-slate-700'
                  }`}
                ></div>

                {/* Center Tap Point for Eve in Intercept/Tamper Mode */}
                {(isInterceptMode || isTamperMode) && (
                  <div className="absolute left-1/2 -translate-x-1/2 -top-1.5 z-20 flex flex-col items-center">
                    <span
                      className={`w-3 h-3 rounded-full border-2 transition-all ${
                        isObserving
                          ? isTamperMode
                            ? 'bg-rose-500 border-rose-200 shadow-rose-500/60 shadow-md animate-ping'
                            : 'bg-amber-400 border-amber-200 shadow-amber-500/50 shadow-md animate-ping'
                          : isTamperMode
                          ? 'bg-rose-600/70 border-slate-900'
                          : 'bg-amber-500/60 border-slate-900'
                      }`}
                    ></span>
                  </div>
                )}

                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div
                    className={`px-3 py-1 rounded-full border text-[10px] font-mono flex items-center gap-1.5 transition-all shadow-sm ${
                      isObserving
                        ? isTamperMode
                          ? 'bg-rose-950/95 border-rose-500/60 text-rose-200 shadow-md'
                          : 'bg-amber-950/95 border-amber-500/60 text-amber-200 shadow-md'
                        : isTransmitting
                        ? isTamperMode
                          ? 'bg-rose-950/90 border-rose-500/50 text-rose-300 shadow-rose-500/20'
                          : 'bg-cyan-950/90 border-cyan-500/50 text-cyan-300 shadow-cyan-glow'
                        : isAuthenticating
                        ? isTamperMode
                          ? 'bg-rose-950/80 border-rose-500/40 text-rose-300'
                          : 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isObserving
                          ? isTamperMode
                            ? 'bg-rose-400 animate-ping'
                            : 'bg-amber-400 animate-ping'
                          : isTransmitting
                          ? isTamperMode
                            ? 'bg-rose-400 animate-ping'
                            : 'bg-cyan-400 animate-ping'
                          : isAuthenticating
                          ? isTamperMode
                            ? 'bg-rose-400'
                            : 'bg-emerald-400'
                          : 'bg-slate-500'
                      }`}
                    ></span>
                    {isObserving
                      ? isTamperMode
                        ? 'Eve Manipulating Ciphertext'
                        : 'Eve Observing Transit Wire'
                      : isTransmitting
                      ? isTamperMode
                        ? 'Tampered Packet In Transit'
                        : 'Encrypted Packet In Transit'
                      : isAuthenticating
                      ? 'Packet Received • Authenticating'
                      : isTamperMode
                      ? 'MitM Interceptor Attached'
                      : isInterceptMode
                      ? 'Wire Tapped • Ready for Intercept'
                      : 'Channel Idle • Ready for Packets'}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center">
                <span className="text-[10px] font-mono text-emerald-400 font-bold mb-1">RX</span>
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isAuthenticating
                      ? isTamperMode
                        ? 'bg-rose-400 shadow-rose-glow ring-2 ring-rose-400/50 animate-pulse'
                        : 'bg-emerald-400 shadow-emerald-glow ring-2 ring-emerald-400/50 animate-pulse'
                      : 'bg-emerald-600'
                  }`}
                ></span>
              </div>
            </div>

            {/* Packet Transit Corridor */}
            <div className="w-full relative flex items-center justify-center min-h-[58px]">
              {isTransmitting ? (
                <AnimatedPacket
                  ciphertextHex={ciphertextHex}
                  tamperedCiphertextHex={tamperedCiphertextHex}
                  authTagHex={authTagHex}
                  mode={selectedMode}
                  onAnimationComplete={onPacketArrived}
                />
              ) : (
                <div className="w-full max-w-xs border border-dashed border-slate-800/80 rounded-lg py-2 px-3 flex items-center justify-center text-slate-600 text-xs font-mono gap-2">
                  {isTamperMode ? (
                    <>
                      <Zap className="w-3.5 h-3.5 text-rose-500/70" />
                      <span className="text-rose-400/80">[ MitM Interception Node Active ]</span>
                    </>
                  ) : isInterceptMode ? (
                    <>
                      <Eye className="w-3.5 h-3.5 text-amber-500/60" />
                      <span className="text-amber-500/60">[ Wire Tapped by Eve ]</span>
                    </>
                  ) : (
                    <>
                      <Activity className="w-3.5 h-3.5 text-slate-600" />
                      <span>[ Packet Transit Corridor ]</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Network channel status footer */}
      <div className="mt-5 pt-4 border-t border-slate-800/60">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span className="flex items-center gap-1.5 text-slate-400">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400/80" />
            Adversary Threat Model
          </span>
          <span
            className={`text-[11px] font-mono ${
              isTamperMode
                ? 'text-rose-400 font-semibold'
                : isInterceptMode
                ? 'text-amber-400/90'
                : 'text-slate-500'
            }`}
          >
            {isTamperMode
              ? 'Active MitM Byte Injection'
              : isInterceptMode
              ? 'Passive Sniffer Attached'
              : 'Eve Active / Passive Tap'}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

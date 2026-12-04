import React from 'react';
import {
  ShieldCheck,
  Eye,
  Zap,
  KeyRound,
  Check,
  RotateCcw,
  Sparkles,
  Shield,
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function ExperimentControls({
  selectedMode = 'normal',
  onSelectMode,
  disabled = false,
  demoMode = false,
  onToggleDemoMode,
  onResetExperiment,
}) {
  const modes = [
    {
      id: 'normal',
      label: 'Normal Communication',
      icon: ShieldCheck,
      summary: 'Correct key • Untouched ciphertext • Secure delivery',
      securityProperty: 'Confidentiality + Integrity + Authentication',
      description: 'Standard secure end-to-end transmission with AES-256-GCM authentication.',
      badge: 'Legitimate',
      isReady: true,
      color: 'cyan',
    },
    {
      id: 'intercept',
      label: 'Intercept',
      icon: Eye,
      summary: 'Passive attacker observes encrypted network traffic',
      securityProperty: 'Confidentiality',
      description: 'Eve passively captures ciphertext, IV, and tag in transit. Tests confidentiality.',
      badge: 'Passive Sniffing',
      isReady: true,
      color: 'amber',
    },
    {
      id: 'tamper',
      label: 'Tamper',
      icon: Zap,
      summary: 'Active attacker modifies encrypted data in transit',
      securityProperty: 'Integrity + Authentication',
      description: 'Eve modifies ciphertext bits in transit. Tests integrity & authentication rejection.',
      badge: 'Active MitM',
      isReady: true,
      color: 'rose',
    },
    {
      id: 'wrong_key',
      label: 'Wrong Key',
      icon: KeyRound,
      summary: 'Receiver attempts authenticated decryption with an incorrect key',
      securityProperty: 'Key Dependency + Authentication',
      description: 'Bob attempts decryption using an independent mismatched 256-bit AES key.',
      badge: 'Key Dependency',
      isReady: true,
      color: 'rose',
    },
  ];

  const currentModeObj = modes.find((m) => m.id === selectedMode) || modes[0];

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="rounded-2xl glass-panel p-5 sm:p-6 border border-slate-800 shadow-xl space-y-4"
    >
      {/* Top Header with Demo Mode and Reset Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold font-mono tracking-wider text-white uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded bg-cyan-400"></span>
            Experiment Controls
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Select an operational mode to demonstrate confidentiality, integrity, and key dependency
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Demo Mode Toggle */}
          <button
            onClick={onToggleDemoMode}
            className={`px-3 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
              demoMode
                ? 'bg-cyan-950/80 border-cyan-500/60 text-cyan-300 shadow-cyan-glow'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle prefilled presentation payloads"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Demo Mode: {demoMode ? 'ON' : 'OFF'}</span>
          </button>

          {/* Reset Experiment Button */}
          <button
            onClick={onResetExperiment}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-xs font-mono text-slate-300 flex items-center gap-1.5 transition-all cursor-pointer"
            title="Clear current transmission buffers and reset to idle"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reset Experiment</span>
          </button>
        </div>
      </div>

      {/* Grid of 4 Control Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {modes.map((mode) => {
          const isSelected = selectedMode === mode.id;
          const Icon = mode.icon;

          let selectedClasses = 'bg-cyan-950/40 border-cyan-500/60 shadow-cyan-glow text-white';
          let iconSelected = 'bg-cyan-500/20 text-cyan-400';
          let checkBadge = 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';

          if (mode.id === 'intercept') {
            selectedClasses = 'bg-amber-950/40 border-amber-500/60 shadow-amber-500/20 shadow-md text-white';
            iconSelected = 'bg-amber-500/20 text-amber-400';
            checkBadge = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
          } else if (mode.id === 'tamper' || mode.id === 'wrong_key') {
            selectedClasses = 'bg-rose-950/40 border-rose-500/70 shadow-rose-500/30 shadow-lg text-white';
            iconSelected = 'bg-rose-500/20 text-rose-400';
            checkBadge = 'bg-rose-500/20 text-rose-300 border-rose-500/40 font-bold';
          }

          return (
            <motion.button
              key={mode.id}
              whileHover={mode.isReady && !disabled ? { scale: 1.01 } : {}}
              whileTap={mode.isReady && !disabled ? { scale: 0.99 } : {}}
              disabled={!mode.isReady || disabled}
              onClick={() => mode.isReady && onSelectMode?.(mode.id)}
              className={`text-left p-3.5 rounded-xl border transition-all duration-200 flex flex-col justify-between relative cursor-pointer ${
                isSelected
                  ? `${selectedClasses}`
                  : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:border-slate-700 hover:bg-slate-900/50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`p-2 rounded-lg ${
                      isSelected ? iconSelected : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  {isSelected ? (
                    <span className={`flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${checkBadge}`}>
                      <Check className="w-3 h-3" /> Active
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-slate-500">
                      {mode.badge}
                    </span>
                  )}
                </div>

                <h3 className="font-mono text-xs sm:text-sm font-semibold tracking-wide text-slate-100">
                  {mode.label}
                </h3>
                <p className="text-[11px] text-slate-400 font-sans mt-1 leading-snug line-clamp-2">
                  {mode.description}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Requirement 1: Clear Compact Experiment Header Banner */}
      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
          <span className="font-semibold text-slate-200 uppercase tracking-wide">
            {currentModeObj.label}:
          </span>
          <span className="text-slate-300">
            "{currentModeObj.summary}"
          </span>
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <Shield className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
          <span className="text-slate-400 text-[11px]">Security Property:</span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 text-[11px] font-semibold">
            {currentModeObj.securityProperty}
          </span>
        </div>
      </div>
    </motion.section>
  );
}

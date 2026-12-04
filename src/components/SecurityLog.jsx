import React, { useRef, useEffect } from 'react';
import { Terminal, Shield, Trash2, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * SecurityLog Component
 * Formatted cybersecurity console showing dynamically timestamped audit events.
 * Categories: INFO, CRYPTO, NETWORK, ATTACK, SUCCESS, REJECTED
 */
export default function SecurityLog({ logs = [], onClearLog }) {
  const scrollRef = useRef(null);

  // Auto-scroll to bottom as new security events arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getCategoryBadge = (level) => {
    const norm = (level || 'INFO').toUpperCase();

    if (norm === 'SUCCESS') {
      return (
        <span className="w-20 inline-block text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded text-center bg-emerald-950/60 text-emerald-400 border border-emerald-800/60">
          SUCCESS
        </span>
      );
    }
    if (norm === 'REJECTED' || norm === 'ERROR') {
      return (
        <span className="w-20 inline-block text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded text-center bg-rose-950/80 text-rose-300 border border-rose-600/80">
          REJECTED
        </span>
      );
    }
    if (norm === 'ATTACK') {
      return (
        <span className="w-20 inline-block text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded text-center bg-rose-950/70 text-rose-300 border border-rose-700/60">
          ATTACK
        </span>
      );
    }
    if (norm === 'NETWORK') {
      return (
        <span className="w-20 inline-block text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded text-center bg-cyan-950/60 text-cyan-400 border border-cyan-800/60">
          NETWORK
        </span>
      );
    }
    if (norm === 'CRYPTO') {
      return (
        <span className="w-20 inline-block text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded text-center bg-blue-950/60 text-blue-300 border border-blue-800/60">
          CRYPTO
        </span>
      );
    }
    return (
      <span className="w-20 inline-block text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded text-center bg-slate-900 text-slate-300 border border-slate-700">
        INFO
      </span>
    );
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="rounded-2xl glass-panel border border-slate-800 shadow-xl overflow-hidden"
    >
      {/* Terminal Title Bar */}
      <div className="px-5 py-3.5 sm:px-6 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="flex space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-700"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-slate-700"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-slate-700"></span>
          </div>
          <div className="h-4 w-px bg-slate-800 mx-1"></div>
          <h2 className="text-xs sm:text-sm font-bold font-mono tracking-wider text-slate-200 flex items-center gap-1.5 uppercase">
            <Terminal className="w-4 h-4 text-cyan-400" />
            Security Event Console
          </h2>
        </div>

        <div className="flex items-center space-x-3 text-xs font-mono text-slate-400">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[11px]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Audit Live • {logs.length} Events
          </span>

          {/* Clear Log Button */}
          <button
            onClick={onClearLog}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer text-[11px]"
            title="Clear console view (preserves session keys)"
          >
            <Trash2 className="w-3 h-3 text-slate-400" />
            <span>Clear Log</span>
          </button>
        </div>
      </div>

      {/* Terminal Body */}
      <div
        ref={scrollRef}
        className="p-4 sm:p-5 bg-[#05080f]/95 font-mono text-xs sm:text-sm min-h-[150px] max-h-[280px] overflow-y-auto space-y-1.5 scroll-smooth"
      >
        {logs.length === 0 ? (
          <div className="py-8 text-center text-slate-600 text-xs italic">
            Console log cleared. Next event will appear upon transmission.
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="flex items-start space-x-2.5 py-1 px-2 rounded hover:bg-slate-900/40 transition-colors"
            >
              <span className="text-slate-600 select-none text-xs mt-0.5">❯</span>
              <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap mt-0.5">
                {log.timestamp}
              </span>
              <div className="flex-shrink-0 mt-0.5">
                {getCategoryBadge(log.level)}
              </div>
              <span className="text-slate-200 font-mono text-xs sm:text-sm break-all leading-snug">
                {log.message}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Terminal Footer */}
      <div className="px-5 py-2 bg-slate-950/90 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-500">
        <span>Standard: NIST SP 800-38D Authenticated Encryption</span>
        <span className="text-slate-500">SubtleCrypto Engine</span>
      </div>
    </motion.section>
  );
}

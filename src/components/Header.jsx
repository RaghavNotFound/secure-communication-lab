import React from 'react';
import { Shield, ShieldCheck, Cpu } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Header() {
  return (
    <header className="border-b border-slate-800/80 bg-slate-950/60 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Left: Branding & Title */}
        <div className="flex items-center space-x-3.5">
          <div className="relative">
            <div className="w-11 h-11 rounded-xl bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-cyan-glow">
              <Shield className="w-6 h-6 text-cyan-400" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-cyan-400 border-2 border-slate-950 animate-pulse"></span>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-sans">
                Secure Communication Lab
              </h1>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium bg-cyan-950/80 text-cyan-300 border border-cyan-800/60">
                PBL
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 font-mono tracking-wide flex items-center gap-1.5 mt-0.5">
              <span>AES-GCM</span>
              <span className="text-cyan-500">•</span>
              <span className="text-slate-300">Alice ↔ Bob</span>
              <span className="text-slate-600 hidden md:inline">|</span>
              <span className="text-slate-500 hidden md:inline">Authenticated Encryption with Associated Data (AEAD)</span>
            </p>
          </div>
        </div>

        {/* Right: Status indicator */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 shadow-inner">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-mono text-emerald-400 font-medium tracking-wider uppercase">
              Secure Lab Ready
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Key,
  Lock,
  Hash,
  ShieldCheck,
  ShieldX,
  Cpu,
  Copy,
  Check,
  Eye,
  EyeOff,
  AlertTriangle,
  Zap,
  KeyRound,
  FileText,
  Activity,
  Layers,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CryptoDetails({
  algorithm = 'AES-256-GCM',
  plaintext = '--',
  ciphertext = '--',
  tamperedCiphertext = null,
  nonce = '--',
  authTag = '--',
  authStatus = 'Awaiting Transmission',
  integrityStatus = null,
  decryptionStatus = null,
  sessionKeyHex = null,
  isTamperMode = false,
  isWrongKeyMode = false,
}) {
  const [isOpen, setIsOpen] = useState(true);
  const [showSessionKey, setShowSessionKey] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  const handleCopy = (fieldId, text) => {
    if (!text || text === '--') return;
    navigator.clipboard?.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => {
      setCopiedField(null);
    }, 2000);
  };

  const getStatusBadge = (status) => {
    if (
      status.includes('Authenticated') ||
      status.includes('Verified') ||
      status === 'PASSED' ||
      status === 'Correct Session Key (Key A)'
    ) {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-800/60 shadow-emerald-glow">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse"></span>
          {status}
        </span>
      );
    }
    if (
      status.includes('Encrypting') ||
      status.includes('Authenticating') ||
      status.includes('Decrypting') ||
      status.includes('In Transit') ||
      status.includes('Attempting')
    ) {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono font-semibold bg-cyan-950/60 text-cyan-400 border border-cyan-800/60">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mr-1.5 animate-ping"></span>
          {status}
        </span>
      );
    }
    if (
      status.includes('Failed') ||
      status.includes('Mismatch') ||
      status.includes('Rejected') ||
      status.includes('TAMPERING') ||
      status.includes('Incorrect') ||
      status === 'FAILED' ||
      status === 'REJECTED' ||
      status === 'NO' ||
      status === 'NO (Mismatch)'
    ) {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-rose-950/80 text-rose-300 border border-rose-600/80 shadow-rose-glow">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mr-1.5 animate-pulse"></span>
          {status}
        </span>
      );
    }
    if (status === 'NO (Intact)' || status === 'UNCHANGED' || status === 'Intact' || status === 'Unmodified') {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono font-semibold bg-slate-900 text-slate-300 border border-slate-700">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5"></span>
          {status}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono font-semibold bg-slate-900 text-slate-400 border border-slate-800">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-500 mr-1.5"></span>
        {status}
      </span>
    );
  };

  // Section 1: Cryptographic Parameters
  const parametersFields = [
    {
      id: 'algorithm',
      label: 'Algorithm',
      value: algorithm,
      badge: 'NIST SP 800-38D',
      icon: Cpu,
      description: 'Galois/Counter Mode (Authenticated Encryption with Associated Data - AEAD)',
    },
    {
      id: 'keySize',
      label: 'Key Size',
      value: '256 bits',
      badge: 'AES-256 Symmetric',
      icon: Key,
      description: 'Quantum-resistant symmetric secret key length',
    },
    {
      id: 'nonceSize',
      label: 'Nonce / IV',
      value: '96 bits',
      badge: '12 Bytes Unique',
      icon: KeyRound,
      description: '96-bit IV — the recommended GCM size, allowing efficient direct derivation of the initial counter block (J0).',
    },
    {
      id: 'tagSize',
      label: 'Authentication Tag',
      value: '128 bits',
      badge: '16 Bytes Full Tag',
      icon: ShieldCheck,
      description: '128-bit AES-GCM Authentication Tag verifying ciphertext integrity & authenticity',
    },
  ];

  // Section 2: Transmission Data
  const transmissionDataFields = [
    {
      id: 'plaintext',
      label: isTamperMode || isWrongKeyMode ? 'Original Plaintext' : 'Plaintext',
      value: plaintext,
      icon: Lock,
      canCopy: plaintext !== '--',
      description: 'Original unencrypted UTF-8 payload buffer',
    },
    {
      id: 'ciphertext',
      label: isTamperMode ? 'Original Ciphertext' : 'Ciphertext',
      value: ciphertext,
      icon: Hash,
      canCopy: ciphertext !== '--',
      description: 'AES-GCM ciphertext bytes in hexadecimal representation',
    },
  ];

  if (isTamperMode) {
    transmissionDataFields.push({
      id: 'tamperedCiphertext',
      label: 'Tampered Ciphertext',
      value: tamperedCiphertext || '--',
      icon: Zap,
      canCopy: !!tamperedCiphertext && tamperedCiphertext !== '--',
      badge: 'Byte 0 Modified',
      isTamperedField: true,
      description: 'Modified ciphertext forwarded across wire with altered byte 0',
    });
  }

  transmissionDataFields.push(
    {
      id: 'nonce',
      label: 'Nonce',
      value: nonce,
      icon: Key,
      canCopy: nonce !== '--',
      badge: isTamperMode || isWrongKeyMode ? 'Unchanged' : '96-bit (12 Bytes)',
      description: 'Unique initialization vector generated randomly per message',
    },
    {
      id: 'authTag',
      label: 'Authentication Tag',
      value: authTag,
      icon: ShieldCheck,
      canCopy: authTag !== '--',
      badge: isTamperMode || isWrongKeyMode ? 'Original Tag' : '128-bit (16 Bytes)',
      description: '128-bit AES-GCM Authentication Tag verifying ciphertext integrity & authenticity',
    }
  );

  // Section 3: Verification
  const verificationFields = [
    {
      id: 'authStatus',
      label: 'Authentication',
      value: authStatus,
      icon:
        authStatus.includes('Failed') || authStatus === 'FAILED'
          ? ShieldX
          : ShieldCheck,
      statusBadge: true,
      description: 'Authentication tag verification result at Bob’s node',
    },
    {
      id: 'integrityStatus',
      label: 'Integrity',
      value:
        integrityStatus ||
        (isTamperMode && authStatus.includes('Failed')
          ? 'TAMPERING DETECTED'
          : authStatus.includes('Authenticated')
          ? 'Intact'
          : 'Monitored'),
      icon: isTamperMode && authStatus.includes('Failed') ? ShieldX : ShieldCheck,
      statusBadge: true,
      description: 'Ciphertext integrity state across transmission channel',
    },
    {
      id: 'decryptionStatus',
      label: 'Decryption',
      value:
        decryptionStatus ||
        (authStatus.includes('Failed')
          ? 'REJECTED'
          : authStatus.includes('Authenticated')
          ? 'SUCCESS'
          : 'Awaiting'),
      icon: authStatus.includes('Failed') ? Lock : Check,
      statusBadge: true,
      description: 'Plaintext release decision under authenticated encryption model',
    },
  ];

  if (isWrongKeyMode) {
    verificationFields.push({
      id: 'keyMatch',
      label: 'Key Match',
      value: 'NO (Mismatch)',
      icon: KeyRound,
      statusBadge: true,
      description: 'Comparison result between Alice Key A and Bob Key B',
    });
  }

  const renderFieldCard = (field) => {
    const Icon = field.icon;
    const isCopied = copiedField === field.id;

    return (
      <div
        key={field.id}
        className={`bg-slate-950/80 border rounded-xl p-3.5 flex flex-col justify-between transition-all ${
          field.isTamperedField
            ? 'border-rose-900/60 bg-rose-950/10'
            : 'border-slate-800/80 hover:border-slate-700/80'
        }`}
      >
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span
              className={`text-xs font-mono font-medium flex items-center gap-1.5 ${
                field.isTamperedField ? 'text-rose-300 font-semibold' : 'text-slate-400'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${
                  field.isTamperedField ? 'text-rose-400' : 'text-cyan-400'
                }`}
              />
              {field.label}
            </span>

            <div className="flex items-center gap-1.5">
              {field.badge && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded border ${
                    field.isTamperedField
                      ? 'bg-rose-950/80 text-rose-300 border-rose-800/60'
                      : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}
                >
                  {field.badge}
                </span>
              )}
              {field.canCopy && (
                <button
                  onClick={() => handleCopy(field.id, field.value)}
                  title="Copy to clipboard"
                  className="p-1 rounded text-slate-500 hover:text-cyan-400 hover:bg-slate-900 transition-colors cursor-pointer"
                >
                  {isCopied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="py-1">
            {field.statusBadge ? (
              getStatusBadge(field.value)
            ) : (
              <div
                className={`font-mono text-xs bg-slate-900/60 px-2.5 py-1.5 rounded border break-all select-all leading-relaxed max-h-24 overflow-y-auto ${
                  field.isTamperedField
                    ? 'text-rose-300 border-rose-900/60'
                    : 'text-slate-200 border-slate-800/60'
                }`}
              >
                {field.value}
              </div>
            )}
          </div>
        </div>

        <p className="text-[10px] text-slate-500 font-mono mt-2 pt-2 border-t border-slate-900 leading-tight">
          {field.description}
        </p>
      </div>
    );
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.25 }}
      className="rounded-2xl glass-panel border border-slate-800 shadow-xl overflow-hidden transition-all"
    >
      {/* Header bar that toggles collapsible */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-5 sm:p-6 flex items-center justify-between text-left hover:bg-slate-900/40 transition-colors cursor-pointer"
      >
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold font-mono tracking-wider text-white uppercase flex items-center gap-2">
              Cryptographic Details
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Structured inspection of parameters, transmission data, and verification results
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-slate-400 font-mono text-xs">
          <span className="hidden sm:inline-block">
            {isOpen ? 'Collapse' : 'Expand'}
          </span>
          <div className="p-1 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </button>

      {/* Collapsible Content */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            <div className="px-5 pb-6 sm:px-6 border-t border-slate-800/80 pt-5 space-y-6">
              {/* Category 1: CRYPTOGRAPHIC PARAMETERS */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-cyan-400 uppercase">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Cryptographic Parameters</span>
                  <div className="h-px flex-1 bg-slate-800/80 ml-2"></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {parametersFields.map(renderFieldCard)}
                </div>
              </div>

              {/* Category 2: TRANSMISSION DATA */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-cyan-400 uppercase">
                  <Hash className="w-3.5 h-3.5" />
                  <span>Transmission Data</span>
                  <div className="h-px flex-1 bg-slate-800/80 ml-2"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {transmissionDataFields.map(renderFieldCard)}
                </div>
              </div>

              {/* Category 3: VERIFICATION */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-cyan-400 uppercase">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verification & Authentication</span>
                  <div className="h-px flex-1 bg-slate-800/80 ml-2"></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {verificationFields.map(renderFieldCard)}
                </div>
              </div>

              {/* Educational Session Key Inspector (Hidden by default) */}
              <div className="border border-slate-800/90 rounded-xl p-4 bg-slate-950/60 mt-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 mt-0.5">
                      <Key className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold tracking-wide text-slate-200 uppercase">
                          Session Key Inspection
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          Educational Only
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-amber-400/80 mt-0.5 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-amber-400" />
                        Educational demonstration only — secret keys must not be exposed in real systems.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowSessionKey(!showSessionKey)}
                    className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-mono text-slate-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {showSessionKey ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                        <span>Hide Session Key</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Show Session Key</span>
                      </>
                    )}
                  </button>
                </div>

                {showSessionKey && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 pt-3 border-t border-slate-800/80"
                  >
                    <div className="flex items-center justify-between mb-1 text-[11px] font-mono text-slate-400">
                      <span>Shared 256-bit Symmetric Key A (Raw Hexadecimal representation):</span>
                      {sessionKeyHex && (
                        <button
                          onClick={() => handleCopy('sessionKey', sessionKeyHex)}
                          className="flex items-center gap-1 text-slate-400 hover:text-cyan-400 cursor-pointer"
                        >
                          {copiedField === 'sessionKey' ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Key</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    <div className="font-mono text-xs text-amber-300 bg-slate-950 p-2.5 rounded border border-amber-900/40 break-all select-all">
                      {sessionKeyHex || 'Session key will be generated upon first transmission.'}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

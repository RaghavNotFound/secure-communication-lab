import React, { useState, useRef } from 'react';
import Header from './components/Header';
import ParticipantCard from './components/ParticipantCard';
import NetworkChannel from './components/NetworkChannel';
import EveAttacker from './components/EveAttacker';
import ConfidentialityResult from './components/ConfidentialityResult';
import IntegrityResult from './components/IntegrityResult';
import WrongKeyResult from './components/WrongKeyResult';
import ExperimentControls from './components/ExperimentControls';
import ExperimentStepIndicator from './components/ExperimentStepIndicator';
import SecurityPropertyStatus from './components/SecurityPropertyStatus';
import CryptoDetails from './components/CryptoDetails';
import SecurityLog from './components/SecurityLog';
import {
  generateKey,
  exportKeyToHex,
  encryptMessage,
  decryptMessage,
  tamperCiphertext,
  reconstructGcmPayload,
} from './utils/crypto';

export default function App() {
  // Operational mode: 'normal' | 'intercept' | 'tamper' | 'wrong_key'
  const [selectedMode, setSelectedMode] = useState('normal');

  // Presentation Demo Mode toggle
  const [demoMode, setDemoMode] = useState(true);

  // Demo payloads for classroom presentations
  const demoPayloads = {
    normal: 'Hello Bob, this message is confidential.',
    intercept: 'Meet me at 5 PM.',
    tamper: 'Transfer ₹5000 to Bob.',
    wrong_key: 'Confidential Project Data',
  };

  // Alice & Bob message buffers
  const [aliceMessage, setAliceMessage] = useState(demoPayloads.normal);
  const [bobMessage, setBobMessage] = useState('Waiting for secure message...');
  const [inputError, setInputError] = useState(null);

  // Transmission State Machine:
  // 'idle' | 'encrypting' | 'transmitting' | 'intercepting' | 'transmitting_to_bob' | 'authenticating' | 'decrypting' | 'success' | 'rejected' | 'error'
  const [transmissionState, setTransmissionState] = useState('idle');

  // Eve Attacker State
  const [isEveObserving, setIsEveObserving] = useState(false);
  const [hasEveObserved, setHasEveObserved] = useState(false);
  const [eveCapturedData, setEveCapturedData] = useState({
    ciphertextHex: '',
    tamperedCiphertextHex: '',
    originalByteHex: '',
    tamperedByteHex: '',
    byteIndex: 0,
    operation: 'Bit flip: XOR 0x01',
    nonceHex: '',
    authTagHex: '',
  });

  // Cryptographic session keys: Key A (Legitimate session)
  const sessionKeyRef = useRef(null);
  const [sessionKeyHex, setSessionKeyHex] = useState(null);

  // Live Cryptographic Details
  const [cryptoParams, setCryptoParams] = useState({
    algorithm: 'AES-256-GCM',
    plaintext: '--',
    ciphertext: '--',
    tamperedCiphertext: null,
    nonce: '--',
    authTag: '--',
    authStatus: 'Awaiting Transmission',
    integrityStatus: null,
    decryptionStatus: null,
  });

  // Transient transmission buffers for animation
  const [transitData, setTransitData] = useState({
    ciphertextHex: '',
    tamperedCiphertextHex: '',
    authTagHex: '',
  });

  // Dynamic timestamp generator
  const getTimestamp = () => {
    const now = new Date();
    return now.toTimeString().split(' ')[0];
  };

  // Security Event Log entries
  const [logs, setLogs] = useState([
    {
      id: 1,
      timestamp: getTimestamp(),
      level: 'INFO',
      message: 'System initialized — secure laboratory ready.',
    },
  ]);

  const addLog = (level, message) => {
    setLogs((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        timestamp: getTimestamp(),
        level, // 'INFO' | 'CRYPTO' | 'NETWORK' | 'ATTACK' | 'SUCCESS' | 'REJECTED'
        message,
      },
    ]);
  };

  /**
   * Mode Switching Handler
   * Resets transient experiment state while keeping session key intact.
   */
  const handleSelectMode = (newMode) => {
    if (newMode === selectedMode) return;

    if (
      transmissionState !== 'idle' &&
      transmissionState !== 'success' &&
      transmissionState !== 'rejected' &&
      transmissionState !== 'error'
    ) {
      return;
    }

    setSelectedMode(newMode);
    setTransmissionState('idle');
    setBobMessage('Waiting for secure message...');
    setIsEveObserving(false);
    setHasEveObserved(false);
    setEveCapturedData({
      ciphertextHex: '',
      tamperedCiphertextHex: '',
      originalByteHex: '',
      tamperedByteHex: '',
      byteIndex: 0,
      operation: 'Bit flip: XOR 0x01',
      nonceHex: '',
      authTagHex: '',
    });
    setTransitData({
      ciphertextHex: '',
      tamperedCiphertextHex: '',
      authTagHex: '',
    });
    setCryptoParams({
      algorithm: 'AES-256-GCM',
      plaintext: '--',
      ciphertext: '--',
      tamperedCiphertext: null,
      nonce: '--',
      authTag: '--',
      authStatus: 'Awaiting Transmission',
      integrityStatus: null,
      decryptionStatus: null,
    });

    if (demoMode) {
      setAliceMessage(demoPayloads[newMode] || 'Confidential Message');
    }

    if (newMode === 'wrong_key') {
      addLog('ATTACK', 'Operational mode changed to WRONG KEY (Demonstrating key dependency: Key A ≠ Key B)');
    } else if (newMode === 'tamper') {
      addLog('ATTACK', 'Operational mode changed to TAMPER (Active Attacker Eve altering wire bytes)');
    } else if (newMode === 'intercept') {
      addLog('NETWORK', 'Operational mode changed to INTERCEPT (Passive Attacker Eve active on channel)');
    } else {
      addLog('INFO', 'Operational mode changed to NORMAL COMMUNICATION (Direct Alice ↔ Bob channel)');
    }
  };

  /**
   * Reset Experiment Handler
   * Clears transient states, buffers, and results, returning UI to idle.
   * Does NOT destroy the AES session key.
   */
  const handleResetExperiment = () => {
    setTransmissionState('idle');
    setBobMessage('Waiting for secure message...');
    setIsEveObserving(false);
    setHasEveObserved(false);
    setInputError(null);
    setEveCapturedData({
      ciphertextHex: '',
      tamperedCiphertextHex: '',
      originalByteHex: '',
      tamperedByteHex: '',
      byteIndex: 0,
      operation: 'Bit flip: XOR 0x01',
      nonceHex: '',
      authTagHex: '',
    });
    setTransitData({
      ciphertextHex: '',
      tamperedCiphertextHex: '',
      authTagHex: '',
    });
    setCryptoParams({
      algorithm: 'AES-256-GCM',
      plaintext: '--',
      ciphertext: '--',
      tamperedCiphertext: null,
      nonce: '--',
      authTag: '--',
      authStatus: 'Awaiting Transmission',
      integrityStatus: null,
      decryptionStatus: null,
    });
    if (demoMode) {
      setAliceMessage(demoPayloads[selectedMode] || 'Confidential Message');
    }
    addLog('INFO', 'Experiment reset to idle state — session key preserved');
  };

  /**
   * Clear Log Handler
   * Clears console without affecting cryptographic state or session keys.
   */
  const handleClearLog = () => {
    setLogs([
      {
        id: Date.now(),
        timestamp: getTimestamp(),
        level: 'INFO',
        message: 'Security event console cleared — cryptographic session active.',
      },
    ]);
  };

  /**
   * Secure Transmission Pipeline
   * Handles Normal, Intercept, Tamper, and Wrong Key experiments
   */
  const handleSend = async () => {
    // 1. Validation
    if (!aliceMessage || aliceMessage.trim() === '') {
      setInputError('Message payload cannot be empty.');
      return;
    }
    setInputError(null);

    // Prevent duplicate triggers while transmission is active
    if (
      transmissionState !== 'idle' &&
      transmissionState !== 'success' &&
      transmissionState !== 'rejected' &&
      transmissionState !== 'error'
    ) {
      return;
    }

    const isWrongKey = selectedMode === 'wrong_key';
    const isTamper = selectedMode === 'tamper';
    const isIntercept = selectedMode === 'intercept';

    // Reset previous observation state for fresh transmission
    setIsEveObserving(false);
    setHasEveObserved(false);
    setBobMessage('Waiting for secure message...');

    try {
      // 2. Ensure session Key A exists or generate fresh 256-bit AES key
      if (!sessionKeyRef.current) {
        addLog('CRYPTO', 'Generating fresh 256-bit AES-GCM session key (Key A)...');
        const newKey = await generateKey();
        sessionKeyRef.current = newKey;
        const hex = await exportKeyToHex(newKey);
        setSessionKeyHex(hex);
        addLog('CRYPTO', 'Session key established: 256-bit symmetric key ready');
      }

      const keyA = sessionKeyRef.current;

      // 3. Phase: ENCRYPTING (Always with legitimate Key A)
      setTransmissionState('encrypting');
      addLog(
        'INFO',
        `Alice created message ("${
          aliceMessage.length > 30 ? aliceMessage.slice(0, 30) + '...' : aliceMessage
        }")`
      );
      addLog('CRYPTO', 'AES-256-GCM encryption started');

      // Real encryption using Web Crypto API with Key A
      const encryptionResult = await encryptMessage(aliceMessage, keyA);

      addLog('CRYPTO', `Fresh 96-bit nonce generated: 0x${encryptionResult.ivHex.slice(0, 8)}...`);
      addLog(
        'SUCCESS',
        isWrongKey
          ? 'Message encrypted using legitimate session key'
          : `Encryption completed (Ciphertext: ${encryptionResult.rawCiphertextHex.length / 2} bytes, Auth Tag: 16 bytes)`
      );

      // Update Cryptographic Details with genuine values
      setCryptoParams({
        algorithm: 'AES-256-GCM',
        plaintext: encryptionResult.plaintext,
        ciphertext: encryptionResult.rawCiphertextHex,
        tamperedCiphertext: null,
        nonce: encryptionResult.ivHex,
        authTag: encryptionResult.authTagHex,
        authStatus:
          isWrongKey
            ? 'Encrypted with Key A • Transmitting across Wire'
            : isTamper || isIntercept
            ? 'Encrypting & Packaging for Insecure Channel'
            : 'Encrypting & Packaging Payload',
        integrityStatus: null,
        decryptionStatus: null,
      });

      setTransitData({
        ciphertextHex: encryptionResult.rawCiphertextHex,
        tamperedCiphertextHex: '',
        authTagHex: encryptionResult.authTagHex,
      });

      // Visual delay for lock encryption transformation (~650ms)
      await new Promise((resolve) => setTimeout(resolve, 650));

      if (isWrongKey) {
        // ========================================================
        // WRONG KEY EXPERIMENT FLOW (Key A != Key B)
        // ========================================================
        setTransmissionState('transmitting');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Encrypted Packet Transmitted Across Channel',
        }));
        addLog('NETWORK', 'Packet transmitted');

        await new Promise((resolve) => setTimeout(resolve, 1800));

        setTransmissionState('authenticating');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Attempting Decryption with Incorrect Key B...',
        }));
        addLog('NETWORK', 'Bob received encrypted packet');

        // Generate independent 256-bit AES Key B
        addLog('CRYPTO', 'Independent AES-256 key generated for wrong-key test');
        const keyB = await generateKey();

        const hexA = await exportKeyToHex(keyA);
        const hexB = await exportKeyToHex(keyB);
        if (hexA === hexB) {
          throw new Error('Key collision occurred: Key A and Key B must be independent');
        }

        addLog('ATTACK', 'Incorrect key supplied for decryption attempt');
        addLog('CRYPTO', 'AES-GCM authenticated decryption started');

        await new Promise((resolve) => setTimeout(resolve, 700));

        // Attempt decryption with Key B
        let authenticationRejected = false;
        try {
          await decryptMessage(
            encryptionResult.ciphertextWithTag,
            keyB,
            encryptionResult.iv
          );
        } catch (authError) {
          authenticationRejected = true;
          console.log('[Expected Wrong-Key Rejection]', authError.name || authError.message);
          addLog('REJECTED', 'Authentication failed');
          addLog('REJECTED', 'Decryption rejected');
          addLog('REJECTED', 'Plaintext not released');
          addLog('SUCCESS', 'Wrong-key experiment completed — key dependency verified');

          setTransmissionState('rejected');
          setBobMessage('AUTHENTICATION FAILED\nDECRYPTION FAILED\nMESSAGE REJECTED');
          setCryptoParams((prev) => ({
            ...prev,
            authStatus: 'FAILED',
            decryptionStatus: 'REJECTED',
          }));
        }

        if (!authenticationRejected) {
          throw new Error('SECURITY TEST FAILED: authenticated decryption unexpectedly succeeded');
        }

      } else if (isTamper) {
        // ========================================================
        // TAMPER EXPERIMENT FLOW (Active MitM Byte Manipulation)
        // ========================================================
        setTransmissionState('transmitting');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Encrypted Packet Entered Insecure Channel',
        }));
        addLog('NETWORK', 'Packet transmitted');

        await new Promise((resolve) => setTimeout(resolve, 1000));

        setTransmissionState('intercepting');
        setIsEveObserving(true);
        addLog('ATTACK', 'Eve intercepted encrypted packet');

        const tamperResult = tamperCiphertext(encryptionResult.rawCiphertextBytes, 0, 0x01);
        const tamperedPayload = reconstructGcmPayload(
          tamperResult.tamperedBytes,
          encryptionResult.authTagBytes
        );

        setEveCapturedData({
          ciphertextHex: encryptionResult.rawCiphertextHex,
          tamperedCiphertextHex: tamperResult.tamperedHex,
          originalByteHex: tamperResult.originalByteHex,
          tamperedByteHex: tamperResult.tamperedByteHex,
          byteIndex: 0,
          operation: 'Bit flip: XOR 0x01',
          nonceHex: encryptionResult.ivHex,
          authTagHex: encryptionResult.authTagHex,
        });

        setCryptoParams((prev) => ({
          ...prev,
          tamperedCiphertext: tamperResult.tamperedHex,
          authStatus: 'Ciphertext Modified by Eve in Transit',
        }));

        setTransitData((prev) => ({
          ...prev,
          tamperedCiphertextHex: tamperResult.tamperedHex,
        }));

        addLog('ATTACK', 'Eve modified ciphertext byte 0');

        await new Promise((resolve) => setTimeout(resolve, 1200));

        setIsEveObserving(false);
        setHasEveObserved(true);
        setTransmissionState('transmitting_to_bob');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Modified Packet Forwarded Toward Bob',
        }));
        addLog('NETWORK', 'Modified packet forwarded toward Bob');

        await new Promise((resolve) => setTimeout(resolve, 1000));

        setTransmissionState('authenticating');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Verifying Authentication Tag...',
        }));
        addLog('NETWORK', 'Bob received modified ciphertext');
        addLog('CRYPTO', 'AES-GCM authentication verification started');

        await new Promise((resolve) => setTimeout(resolve, 650));

        let authenticationRejected = false;
        try {
          await decryptMessage(tamperedPayload, keyA, encryptionResult.iv);
        } catch (authError) {
          authenticationRejected = true;
          console.log('[Expected Cryptographic Rejection]', authError.name || authError.message);
          addLog('REJECTED', 'Authentication failed');
          addLog('REJECTED', 'Ciphertext modification detected');
          addLog('REJECTED', 'Message rejected — plaintext not released');
          addLog('SUCCESS', 'Integrity demonstration completed — AES-GCM detected unauthorized modification');

          setTransmissionState('rejected');
          setBobMessage('AUTHENTICATION FAILED\nTAMPERING DETECTED\nMESSAGE REJECTED');
          setCryptoParams((prev) => ({
            ...prev,
            authStatus: 'FAILED',
            integrityStatus: 'TAMPERING DETECTED',
            decryptionStatus: 'REJECTED',
          }));
        }

        if (!authenticationRejected) {
          throw new Error('SECURITY TEST FAILED: authenticated decryption unexpectedly succeeded');
        }

      } else if (isIntercept) {
        // ========================================================
        // INTERCEPT EXPERIMENT FLOW
        // ========================================================
        setTransmissionState('transmitting');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Encrypted Packet Entered Insecure Channel',
        }));
        addLog('NETWORK', 'Packet transmitted');

        await new Promise((resolve) => setTimeout(resolve, 1000));

        setTransmissionState('intercepting');
        setIsEveObserving(true);
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Packet Intercepted by Eve • Plaintext Protected',
        }));

        setEveCapturedData({
          ciphertextHex: encryptionResult.rawCiphertextHex,
          tamperedCiphertextHex: '',
          originalByteHex: '',
          tamperedByteHex: '',
          byteIndex: 0,
          operation: '',
          nonceHex: encryptionResult.ivHex,
          authTagHex: encryptionResult.authTagHex,
        });

        addLog('NETWORK', 'Eve observed encrypted packet in transit');
        addLog(
          'NETWORK',
          `Eve captured ciphertext, nonce (0x${encryptionResult.ivHex.slice(0, 8)}...) and authentication tag`
        );
        addLog('INFO', 'Secret AES key unavailable to Eve — protected plaintext cannot be directly recovered');

        await new Promise((resolve) => setTimeout(resolve, 1200));

        setIsEveObserving(false);
        setHasEveObserved(true);
        setTransmissionState('transmitting_to_bob');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Packet Continued Past Tap Toward Bob',
        }));
        addLog('NETWORK', 'Packet continued toward Bob');

        await new Promise((resolve) => setTimeout(resolve, 1000));

        setTransmissionState('authenticating');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Authenticating...',
        }));
        addLog('NETWORK', 'Bob received encrypted packet');
        addLog('CRYPTO', 'Verifying 128-bit authentication tag...');

        await new Promise((resolve) => setTimeout(resolve, 600));

        setTransmissionState('decrypting');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Authenticated Decryption in Progress...',
        }));

        const decryptedPlaintext = await decryptMessage(
          encryptionResult.ciphertextWithTag,
          keyA,
          encryptionResult.iv
        );

        addLog('SUCCESS', 'Authentication successful — ciphertext integrity intact');
        addLog('SUCCESS', `Message decrypted successfully: "${decryptedPlaintext}"`);
        addLog('SUCCESS', 'Confidentiality demonstration completed — ciphertext intercepted without exposing plaintext');

        await new Promise((resolve) => setTimeout(resolve, 400));

        setBobMessage(decryptedPlaintext);
        setTransmissionState('success');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Authenticated & Decrypted',
        }));
        addLog('SUCCESS', 'Secure end-to-end transmission complete.');

      } else {
        // ========================================================
        // NORMAL COMMUNICATION FLOW
        // ========================================================
        setTransmissionState('transmitting');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Packet in Transit across Insecure Channel',
        }));
        addLog('NETWORK', 'Packet transmitted');

        await new Promise((resolve) => setTimeout(resolve, 1800));

        setTransmissionState('authenticating');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Authenticating...',
        }));
        addLog('NETWORK', 'Bob received encrypted packet');
        addLog('CRYPTO', 'Verifying 128-bit authentication tag...');

        await new Promise((resolve) => setTimeout(resolve, 600));

        setTransmissionState('decrypting');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Authenticated Decryption in Progress...',
        }));

        const decryptedPlaintext = await decryptMessage(
          encryptionResult.ciphertextWithTag,
          keyA,
          encryptionResult.iv
        );

        addLog('SUCCESS', 'Authentication successful');
        addLog('SUCCESS', `Message decrypted successfully: "${decryptedPlaintext}"`);

        await new Promise((resolve) => setTimeout(resolve, 400));

        setBobMessage(decryptedPlaintext);
        setTransmissionState('success');
        setCryptoParams((prev) => ({
          ...prev,
          authStatus: 'Authenticated & Decrypted',
        }));
        addLog('SUCCESS', 'Secure end-to-end transmission complete.');
      }

    } catch (err) {
      console.error('[Crypto Error]', err);
      setTransmissionState('error');
      setCryptoParams((prev) => ({
        ...prev,
        authStatus: `Operation Failed: ${err.message}`,
      }));
      addLog('REJECTED', `Cryptographic failure: ${err.message}`);
    }
  };

  const isBusy =
    transmissionState !== 'idle' &&
    transmissionState !== 'success' &&
    transmissionState !== 'rejected' &&
    transmissionState !== 'error';

  return (
    <div className="min-h-screen bg-[#070b12] text-slate-100 flex flex-col cyber-grid relative selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Background radial glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 cyber-radial-bg pointer-events-none"></div>

      {/* Header */}
      <Header />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 relative z-10">
        {/* EXPERIMENT CONTROLS: All 4 modes + Demo Mode + Reset Button */}
        <ExperimentControls
          selectedMode={selectedMode}
          onSelectMode={handleSelectMode}
          disabled={isBusy}
          demoMode={demoMode}
          onToggleDemoMode={() => setDemoMode(!demoMode)}
          onResetExperiment={handleResetExperiment}
        />

        {/* COMPACT PROGRESS STEP INDICATOR */}
        <ExperimentStepIndicator
          mode={selectedMode}
          transmissionState={transmissionState}
        />

        {/* MAIN COMMUNICATION AREA: Three horizontally positioned entities */}
        <section aria-label="Main Communication Area">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
            {/* LEFT: Alice (Sender) */}
            <div className="lg:col-span-4 flex flex-col">
              <ParticipantCard
                name="Alice"
                role="Sender"
                isSender={true}
                message={aliceMessage}
                onMessageChange={setAliceMessage}
                onSend={handleSend}
                transmissionState={transmissionState}
                errorMessage={inputError}
              />
            </div>

            {/* CENTER: Insecure Network with Packet Corridor */}
            <div className="lg:col-span-4 flex flex-col">
              <NetworkChannel
                transmissionState={transmissionState}
                selectedMode={selectedMode}
                ciphertextHex={transitData.ciphertextHex}
                tamperedCiphertextHex={transitData.tamperedCiphertextHex}
                authTagHex={transitData.authTagHex}
                isObserving={isEveObserving}
              />
            </div>

            {/* RIGHT: Bob (Receiver) */}
            <div className="lg:col-span-4 flex flex-col">
              <ParticipantCard
                name="Bob"
                role="Receiver"
                isSender={false}
                receivedMessage={bobMessage}
                transmissionState={transmissionState}
                isTamperRejected={selectedMode === 'tamper' && transmissionState === 'rejected'}
                isWrongKeyRejected={selectedMode === 'wrong_key' && transmissionState === 'rejected'}
                isWrongKeyAttempting={selectedMode === 'wrong_key' && transmissionState === 'authenticating'}
              />
            </div>
          </div>
        </section>

        {/* SECURITY PROPERTY INDICATORS */}
        <SecurityPropertyStatus
          mode={selectedMode}
          transmissionState={transmissionState}
        />

        {/* EVE ATTACKER COMPONENT: Shown when Intercept or Tamper mode is active */}
        <EveAttacker
          isActive={selectedMode === 'intercept' || selectedMode === 'tamper'}
          mode={selectedMode}
          isObserving={isEveObserving}
          hasObserved={hasEveObserved}
          capturedData={eveCapturedData}
        />

        {/* EDUCATIONAL RESULT PANELS */}
        <ConfidentialityResult
          isVisible={selectedMode === 'intercept' && transmissionState === 'success'}
        />

        <IntegrityResult
          isVisible={selectedMode === 'tamper' && transmissionState === 'rejected'}
        />

        <WrongKeyResult
          isVisible={selectedMode === 'wrong_key' && transmissionState === 'rejected'}
        />

        {/* CRYPTOGRAPHIC DETAILS (Grouped into Parameters, Transmission Data, Verification) */}
        <CryptoDetails
          algorithm={cryptoParams.algorithm}
          plaintext={cryptoParams.plaintext}
          ciphertext={cryptoParams.ciphertext}
          tamperedCiphertext={cryptoParams.tamperedCiphertext}
          nonce={cryptoParams.nonce}
          authTag={cryptoParams.authTag}
          authStatus={cryptoParams.authStatus}
          integrityStatus={cryptoParams.integrityStatus}
          decryptionStatus={cryptoParams.decryptionStatus}
          sessionKeyHex={sessionKeyHex}
          isTamperMode={selectedMode === 'tamper'}
          isWrongKeyMode={selectedMode === 'wrong_key'}
        />

        {/* SECURITY EVENT CONSOLE */}
        <SecurityLog logs={logs} onClearLog={handleClearLog} />
      </main>

      {/* Requirement 12: Educational Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/90 py-5 text-center text-xs font-mono text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-col sm:items-start text-left">
            <span className="text-slate-300 font-semibold">Educational Cryptography Demonstration</span>
            <span className="text-slate-500 text-[11px]">Built using the Web Crypto API • AES-256-GCM</span>
          </div>
          <p className="text-slate-400 text-[11px] max-w-md text-center sm:text-right">
            This simulation demonstrates cryptographic principles in a controlled environment.
          </p>
        </div>
      </footer>
    </div>
  );
}

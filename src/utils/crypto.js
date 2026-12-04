/**
 * Real Web Crypto AES-256-GCM Cryptographic Service
 * 
 * Standard: NIST SP 800-38D
 * - 256-bit symmetric key
 * - 96-bit (12-byte) initialization vector (Nonce) generated per message
 * - 128-bit (16-byte) AES-GCM authentication tag
 */

function getCryptoSubtle() {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    return window.crypto.subtle;
  }
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    return globalThis.crypto.subtle;
  }
  throw new Error('Web Crypto API (SubtleCrypto) is not available in this environment.');
}

function getCrypto() {
  if (typeof window !== 'undefined' && window.crypto) {
    return window.crypto;
  }
  if (typeof globalThis !== 'undefined' && globalThis.crypto) {
    return globalThis.crypto;
  }
  throw new Error('Web Crypto API is not available in this environment.');
}

/**
 * Converts an ArrayBuffer or Uint8Array to a lowercase hexadecimal string.
 * @param {ArrayBuffer|Uint8Array} buffer
 * @returns {string}
 */
export function bufferToHex(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Converts a hexadecimal string back to a Uint8Array.
 * @param {string} hex
 * @returns {Uint8Array}
 */
export function hexToBuffer(hex) {
  const cleanHex = hex.replace(/[^0-9a-fA-F]/g, '');
  if (cleanHex.length % 2 !== 0) {
    throw new Error('Invalid hexadecimal string: length must be even');
  }
  const pairs = cleanHex.match(/.{1,2}/g) || [];
  return new Uint8Array(pairs.map((byte) => parseInt(byte, 16)));
}

/**
 * Generates a cryptographically secure 256-bit AES-GCM CryptoKey.
 * @returns {Promise<CryptoKey>}
 */
export async function generateKey() {
  const subtle = getCryptoSubtle();
  return await subtle.generateKey(
    {
      name: 'AES-GCM',
      length: 256,
    },
    true, // extractable for educational inspection
    ['encrypt', 'decrypt']
  );
}

/**
 * Exports a CryptoKey to raw hexadecimal string for educational inspection.
 * @param {CryptoKey} key
 * @returns {Promise<string>}
 */
export async function exportKeyToHex(key) {
  const subtle = getCryptoSubtle();
  const rawKeyBuffer = await subtle.exportKey('raw', key);
  return bufferToHex(rawKeyBuffer).toUpperCase();
}

/**
 * Generates a fresh random 96-bit (12-byte) IV/Nonce for AES-GCM.
 * 96-bit IV — the recommended GCM size, allowing efficient direct derivation of the initial counter block (J0).
 * @returns {Uint8Array}
 */
export function generateNonce() {
  const cryptoObj = getCrypto();
  const iv = new Uint8Array(12); // 96 bits = 12 bytes
  cryptoObj.getRandomValues(iv);
  return iv;
}

/**
 * Encrypts a plaintext message using AES-256-GCM.
 * Separates the raw ciphertext and the appended 128-bit authentication tag for display.
 * 
 * @param {string} message - The plaintext string to encrypt
 * @param {CryptoKey} key - The 256-bit AES CryptoKey
 * @param {Uint8Array} [customIv] - Optional explicit IV (defaults to fresh random 96-bit nonce)
 * @returns {Promise<{
 *   ciphertextWithTag: Uint8Array,
 *   rawCiphertextBytes: Uint8Array,
 *   rawCiphertextHex: string,
 *   fullCiphertextHex: string,
 *   authTagBytes: Uint8Array,
 *   authTagHex: string,
 *   ivHex: string,
 *   iv: Uint8Array,
 *   plaintext: string,
 *   plaintextBytes: number
 * }>}
 */
export async function encryptMessage(message, key, customIv = null) {
  const subtle = getCryptoSubtle();

  // 1. UTF-8 encode plaintext
  const encoder = new TextEncoder();
  const encodedPlaintext = encoder.encode(message);

  // 2. Generate a fresh 96-bit IV or use supplied IV
  const iv = customIv || generateNonce();

  // 3. Encrypt using AES-GCM with 128-bit authentication tag length
  const encryptedBuffer = await subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
      tagLength: 128, // 128-bit auth tag (16 bytes)
    },
    key,
    encodedPlaintext
  );

  const ciphertextWithTag = new Uint8Array(encryptedBuffer);

  // 4. In Web Crypto AES-GCM, the 16-byte authentication tag is appended at the end of the output.
  // Separate raw ciphertext and 16-byte authentication tag for display purposes.
  const TAG_BYTE_LENGTH = 16;
  const rawCiphertextBytes = ciphertextWithTag.slice(0, ciphertextWithTag.length - TAG_BYTE_LENGTH);
  const authTagBytes = ciphertextWithTag.slice(ciphertextWithTag.length - TAG_BYTE_LENGTH);

  return {
    ciphertextWithTag,
    rawCiphertextBytes,
    rawCiphertextHex: bufferToHex(rawCiphertextBytes),
    fullCiphertextHex: bufferToHex(ciphertextWithTag),
    authTagBytes,
    authTagHex: bufferToHex(authTagBytes).toUpperCase(),
    ivHex: bufferToHex(iv).toUpperCase(),
    iv,
    plaintext: message,
    plaintextBytes: encodedPlaintext.length,
  };
}

/**
 * Genuine byte-level modification of ciphertext bytes.
 * Flips bit(s) in a designated byte index (default byte 0 with XOR 0x01).
 * 
 * @param {Uint8Array|string} rawCiphertext - Raw ciphertext bytes or hex string
 * @param {number} [byteIndex=0] - Index of byte to tamper
 * @param {number} [xorMask=0x01] - Bit flip mask
 * @returns {{
 *   tamperedBytes: Uint8Array,
 *   tamperedHex: string,
 *   originalByteHex: string,
 *   tamperedByteHex: string,
 *   byteIndex: number,
 *   operation: string
 * }}
 */
export function tamperCiphertext(rawCiphertext, byteIndex = 0, xorMask = 0x01) {
  const bytes = typeof rawCiphertext === 'string' ? hexToBuffer(rawCiphertext) : new Uint8Array(rawCiphertext);
  if (byteIndex < 0 || byteIndex >= bytes.length) {
    throw new Error(`Byte index ${byteIndex} out of bounds for ciphertext of length ${bytes.length}`);
  }

  const tamperedBytes = new Uint8Array(bytes);
  const originalByte = tamperedBytes[byteIndex];
  tamperedBytes[byteIndex] ^= xorMask;
  const tamperedByte = tamperedBytes[byteIndex];

  return {
    tamperedBytes,
    tamperedHex: bufferToHex(tamperedBytes),
    originalByteHex: originalByte.toString(16).padStart(2, '0').toUpperCase(),
    tamperedByteHex: tamperedByte.toString(16).padStart(2, '0').toUpperCase(),
    byteIndex,
    operation: `Bit flip: XOR 0x${xorMask.toString(16).padStart(2, '0')}`,
  };
}

/**
 * Recombines ciphertext (original or tampered) with the original 16-byte authentication tag
 * to form the complete payload required by Web Crypto subtle.decrypt.
 * 
 * @param {Uint8Array|string} rawCiphertextBytes
 * @param {Uint8Array|string} authTagBytes
 * @returns {Uint8Array}
 */
export function reconstructGcmPayload(rawCiphertextBytes, authTagBytes) {
  const cipher = typeof rawCiphertextBytes === 'string' ? hexToBuffer(rawCiphertextBytes) : new Uint8Array(rawCiphertextBytes);
  const tag = typeof authTagBytes === 'string' ? hexToBuffer(authTagBytes) : new Uint8Array(authTagBytes);
  
  if (tag.length !== 16) {
    throw new Error(`Invalid authentication tag length: expected 16 bytes (128 bits), got ${tag.length}`);
  }

  const combined = new Uint8Array(cipher.length + 16);
  combined.set(cipher, 0);
  combined.set(tag, cipher.length);
  return combined;
}

/**
 * Decrypts an AES-256-GCM ciphertext and performs authenticated decryption with 128-bit tag verification.
 * Recombines ciphertext and tag as required by Web Crypto API.
 * 
 * @param {Uint8Array|ArrayBuffer} ciphertextWithTag - Encrypted buffer with appended 16-byte tag
 * @param {CryptoKey} key - The 256-bit AES CryptoKey
 * @param {Uint8Array} iv - The 96-bit IV used during encryption
 * @returns {Promise<string>} - The decrypted UTF-8 plaintext
 */
export async function decryptMessage(ciphertextWithTag, key, iv) {
  const subtle = getCryptoSubtle();

  // Attempt authenticated decryption
  const decryptedBuffer = await subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv,
      tagLength: 128,
    },
    key,
    ciphertextWithTag
  );

  // Decode UTF-8 plaintext
  const decoder = new TextDecoder();
  return decoder.decode(decryptedBuffer);
}

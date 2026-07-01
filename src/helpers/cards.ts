import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import CryptoJS from 'crypto-js';

// ─── CONFIG ────────────────────────────────────────────────────────────────────
const SALT_ROUNDS = 12;

// For AES encryption — store this in an environment variable, never hardcode!
// Must be 32 bytes (256-bit) for AES-256
const ENCRYPTION_KEY =
  process.env.CARD_ENCRYPTION_KEY ??
  crypto.randomBytes(32).toString('hex').slice(0, 32);
// ─── LUHN ALGORITHM ────────────────────────────────────────────────────────────

/**
 * Validates a card number using the Luhn algorithm.
 * Strips dashes/spaces before checking.
 */
export function luhnCheck(cardNum: string): boolean {
  const digits = cardNum.replace(/[-\s]/g, '');
  if (!/^\d+$/.test(digits)) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

/**
 * Calculates the Luhn check digit for a partial card number.
 */
function luhnCheckDigit(partial: string): number {
  const padded = partial + '0';
  const digits = padded.split('').map(Number);

  let sum = 0;
  let shouldDouble = true; // The appended '0' is at the end, so we start doubling from index before it

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = digits[i];

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return (10 - (sum % 10)) % 10;
}

// ─── CARD GENERATION ───────────────────────────────────────────────────────────

/**
 * Generates a random valid card number using the Luhn algorithm.
 * Format: XXXX-XXXX-XXXX-XXXX
 * You can pass a BIN (Bank Identification Number) prefix, e.g. "4" for Visa.
 */
export async function generateCardNum(bin = '4'): Promise<string> {
  // Fill digits randomly until we have 15 digits (16th will be the check digit)
  let partial = bin;
  while (partial.length < 15) {
    partial += Math.floor(Math.random() * 10).toString();
  }

  const checkDigit = luhnCheckDigit(partial);
  const full = partial + checkDigit;
  // Format as XXXX-XXXX-XXXX-XXXX
  return full.match(/.{1,4}/g)!.join('-');
}
export function generateCVV(): string {
  let cvv = '';
  for (let i = 0; i < 3; i++) {
    cvv += Math.floor(Math.random() * 10).toString();
  }
  return cvv;
}
// ─── UNIQUENESS CHECK ──────────────────────────────────────────────────────────

/**
 * Checks whether a card number already exists in the database.
 *
 * Since bcrypt hashes are not deterministic, you should store an additional
 * HMAC (deterministic) alongside the bcrypt hash for uniqueness checks.
 *
 * @param cardNum   - Plain card number (e.g. "4532-1234-5678-9010")
 * @param existingHmacs - Array of HMAC values already stored in your DB
 */
export function generateHmac(cardNum: string): string {
  const normalized = cardNum.replace(/[-\s]/g, '');
  return CryptoJS.HmacSHA256(normalized, ENCRYPTION_KEY).toString(
    CryptoJS.enc.Hex,
  );
}

export function isCardExists(
  cardNum: string,
  existingHmacs: string[],
): boolean {
  const hmac = generateHmac(cardNum);
  return existingHmacs.includes(hmac);
}

// ─── HASHING (bcrypt) — for verification only ─────────────────────────────────

/**
 * Hashes a card number using bcrypt.
 * Use this when you only need to VERIFY a card later (not retrieve the original).
 */
export async function hashCardNum(cardNum: string): Promise<string> {
  const normalized = cardNum.replace(/[-\s]/g, '');
  return bcrypt.hash(normalized, SALT_ROUNDS);
}
export async function hashCvvNum(CvvNumAES: string): Promise<string> {
  return bcrypt.hash(CvvNumAES, SALT_ROUNDS);
}
/**
 * Compares a plain card number against a bcrypt hash.
 * Returns true if they match.
 */
export async function compareCard(
  cardNum: string,
  cardHashNum: string,
): Promise<boolean> {
  const normalized = cardNum.replace(/[-\s]/g, '');
  return bcrypt.compare(normalized, cardHashNum);
}
export async function compareCvv(
  cvv: string,
  cvvHashd: string,
): Promise<boolean> {
  return bcrypt.compare(cvv, cvvHashd);
}

// ─── ENCRYPTION (AES) — for storing & retrieving ──────────────────────────────

/**
 * Encrypts a card number using AES (crypto-js).
 * crypto-js handles IV and padding automatically.
 * Returns a Base64 ciphertext string.
 */
export function encryptCardNum(cardNum: string): string {
  const normalized = cardNum.replace(/[-\s]/g, '');
  return CryptoJS.AES.encrypt(normalized, ENCRYPTION_KEY).toString();
}

/**
 * Decrypts an AES-encrypted card number (crypto-js).
 * Input: Base64 ciphertext returned by encryptCardNum.
 * Returns the card number formatted as XXXX-XXXX-XXXX-XXXX.
 */
export function decryptCardNum(cipherText: string): string {
  const bytes = CryptoJS.AES.decrypt(cipherText, ENCRYPTION_KEY);
  const decrypted = bytes.toString(CryptoJS.enc.Utf8);
  return decrypted.match(/.{1,4}/g)!.join('-');
}

export function encryptCvv(cvv: string): string {
  return CryptoJS.AES.encrypt(cvv, ENCRYPTION_KEY).toString();
}
export function decryptCvv(cipherText: string): string {
  const bytes = CryptoJS.AES.decrypt(cipherText, ENCRYPTION_KEY);
  const decrypted = bytes.toString(CryptoJS.enc.Utf8);
  return decrypted;
}

// ─── USAGE EXAMPLE ─────────────────────────────────────────────────────────────

export async function cardGenerator() {
  // 1. Generate a valid card number with cvv
  const cardNum = await generateCardNum('4'); // Visa-style BIN
  const cvv = generateCVV();
  const hashedCvv = await hashCvvNum(cvv);
  // 3b. Encrypt for storage (AES) — can recover original
  const encryptedCardAES = encryptCardNum(cardNum);
  // 3a. Hash for verification (bcrypt) — cannot recover original

  return {
    encryptedCardAES,
    hashedCvv,
  };
}



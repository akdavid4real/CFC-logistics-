import { randomInt } from "node:crypto";

// No 0/O/1/I/L: avoids mistakes when a customer reads a number over the phone.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/**
 * 8 random chars from a 31-char alphabet is ~8.5e11 combinations,
 * so tracking numbers cannot be guessed by counting up.
 */
export function generateTrackingNumber(): string {
  let s = "";
  for (let i = 0; i < 8; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return `CFC-${s}`;
}

/** Accept "cfc7k3m9qxd", "CFC 7K3M-9QXD" etc. and return the canonical form (or the cleaned input). */
export function normalizeTrackingNumber(input: string): string {
  const cleaned = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (cleaned.startsWith("CFC") && cleaned.length === 11) {
    return `CFC-${cleaned.slice(3)}`;
  }
  return cleaned;
}

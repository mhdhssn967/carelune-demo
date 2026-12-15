// Salted SHA-256 PIN hashing via Web Crypto API (client + serverless compatible)
const SALT = 'carelune_pin_v1_'

export async function hashPin(pin) {
  const clean = String(pin || '').trim()
  const data = new TextEncoder().encode(SALT + clean)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function verifyPinHash(pin, expectedHash) {
  if (!pin || !expectedHash) return false
  const actual = await hashPin(pin)
  return actual === expectedHash
}

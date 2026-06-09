# SecureVault

A frontend-only encrypted password manager built with Next.js and the Web Crypto API. No backend, no third-party crypto libraries — all secrets are encrypted in the browser before they ever touch storage.

---

## Setup

**Requirements:** Node.js ≥ 18

```bash
git clone <repo-url>
cd secure-vault
npm install
npm run dev        # development  http://localhost:3000
npm run build && npm start  # production
```

---

## Features

- **AES-256-GCM encryption** of all secrets before localStorage
- **PBKDF2 key derivation** (310,000 iterations, SHA-256) from master password
- **Lock / Unlock** flow — vault auto-locks on page refresh
- **Password generator** with configurable length and character classes, using `crypto.getRandomValues`
- **Clipboard copy with auto-clear** — copied text is overwritten after 30 seconds
- **Search** — filters secrets in-memory on decrypted data; no re-encryption needed
- **Password strength meter** on every password field

---

## Architecture

```
lib/
  crypto.ts      — PBKDF2 key derivation + AES-GCM encrypt/decrypt
  storage.ts     — localStorage read/write (encrypted payloads only)
  generator.ts   — Cryptographically random password generator
  clipboard.ts   — Copy with auto-clear timer

types/
  vault.ts       — TypeScript interfaces (Secret, EncryptedVault)

components/
  VaultProvider.tsx    — React context; all state lives here
  LockScreen.tsx       — Unlock / create vault UI
  VaultDashboard.tsx   — Search bar, secret list, header
  SecretCard.tsx       — Per-secret display with copy / reveal / delete
  SecretForm.tsx       — Create / edit modal with inline generator
  PasswordGenerator.tsx — Standalone generator widget
```

---

## Security Decisions

### Key derivation
PBKDF2 with 310,000 SHA-256 iterations (OWASP 2023 minimum for PBKDF2-HMAC-SHA256). A new random 128-bit salt is generated each time the vault is re-encrypted, so salts are never reused.

### Encryption
AES-GCM with a 256-bit key. GCM provides authenticated encryption — any tampering with the ciphertext causes decryption to throw, so a wrong password is caught immediately without a separate HMAC.

### IV
A fresh 96-bit IV is generated per encryption operation (the GCM-recommended size). IVs are stored alongside the ciphertext in localStorage as base64.

### Key non-extractability
Both the PBKDF2 material and the derived AES key are imported/derived with `extractable: false`. SubtleCrypto never exposes the raw key bytes to JavaScript.

### Master password
The master password string is held only in React state (`useState`). It is never written to localStorage, sessionStorage, or any other persistent medium. It is cleared from state on lock and on page unload (React state is wiped on refresh).

### Plaintext
Plaintext JSON is constructed in memory, passed directly to `crypto.subtle.encrypt`, and never assigned to a variable that outlives the function call. No secret is ever written to localStorage in plaintext.

### Clipboard
`navigator.clipboard.writeText("")` is called after 30 seconds to overwrite clipboard contents. The timer is also cancelled and the clipboard cleared if the user manually copies something new.

---

## Assumptions

- Single-user, single-device — the vault is local to one browser profile.
- The master password itself is the only authentication factor; there is no account system.
- The app relies on HTTPS (or localhost) for `crypto.subtle` to be available.
- Clipboard auto-clear works in browsers that support the Async Clipboard API (all modern browsers).

---

## Bonus checklist

- [x] Password generator (configurable length, char classes, strength meter)
- [x] Clipboard copy with 30-second auto-clear
- [x] In-memory search (decrypted data only, never re-stored)
- [x] Security decisions documented above

import { encryptVault, decryptVault, EncryptResult } from "./crypto";
import { Secret } from "@/types/vault";

const STORAGE_KEY = "secure_vault";

export function loadEncryptedVault(): EncryptResult | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as EncryptResult;
  } catch {
    return null;
  }
}

export function hasVault(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(STORAGE_KEY) !== null;
}

export function deleteVault(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export async function saveSecrets(
  secrets: Secret[],
  password: string,
): Promise<void> {
  const plaintext = JSON.stringify(secrets);
  const encrypted = await encryptVault(plaintext, password);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(encrypted));
}

export async function loadSecrets(password: string): Promise<Secret[]> {
  const payload = loadEncryptedVault();
  if (!payload) return [];
  const plaintext = await decryptVault(payload, password);
  return JSON.parse(plaintext) as Secret[];
}

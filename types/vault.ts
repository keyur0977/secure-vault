export interface Secret {
  id: string;
  name: string;
  username: string;
  password: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface EncryptedVault {
  salt: string;       // base64 encoded
  iv: string;         // base64 encoded
  ciphertext: string; // base64 encoded
}

export type VaultState = "locked" | "unlocked" | "empty";

"use client";

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  useCallback,
  ReactNode,
} from "react";
import { Secret } from "@/types/vault";
import { saveSecrets, loadSecrets, hasVault, deleteVault } from "@/lib/storage";

type VaultStatus = "loading" | "empty" | "locked" | "unlocked";

interface VaultContextValue {
  status: VaultStatus;
  secrets: Secret[];
  error: string | null;
  createVault: (password: string) => Promise<void>;
  unlock: (password: string) => Promise<void>;
  lock: () => void;
  resetVault: () => void;
  addSecret: (
    secret: Omit<Secret, "id" | "createdAt" | "updatedAt">,
  ) => Promise<void>;
  updateSecret: (
    id: string,
    updates: Partial<Omit<Secret, "id" | "createdAt">>,
  ) => Promise<void>;
  deleteSecret: (id: string) => Promise<void>;
}

const VaultContext = createContext<VaultContextValue | null>(null);

export function useVault() {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error("useVault must be used within VaultProvider");
  return ctx;
}

export function VaultProvider({ children }: { children: ReactNode }) {
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const [statusOverride, setStatus] = useState<VaultStatus | null>(null);
  const status: VaultStatus =
    statusOverride ??
    (isHydrated ? (hasVault() ? "locked" : "empty") : "loading");

  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [masterPassword, setMasterPassword] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const createVault = useCallback(async (password: string) => {
    setError(null);
    try {
      await saveSecrets([], password);
      setMasterPassword(password);
      setSecrets([]);
      setStatus("unlocked");
    } catch (e) {
      setError("Failed to create vault.");
      throw e;
    }
  }, []);

  const unlock = useCallback(async (password: string) => {
    setError(null);
    try {
      const loaded = await loadSecrets(password);
      setMasterPassword(password);
      setSecrets(loaded);
      setStatus("unlocked");
    } catch {
      setError("Incorrect master password. Please try again.");
      throw new Error("Wrong password");
    }
  }, []);

  const lock = useCallback(() => {
    setMasterPassword(null);
    setSecrets([]);
    setStatus("locked");
    setError(null);
  }, []);

  const resetVault = useCallback(() => {
    deleteVault();
    setMasterPassword(null);
    setSecrets([]);
    setStatus("empty");
    setError(null);
  }, []);

  const persist = useCallback(
    async (next: Secret[]) => {
      if (!masterPassword) throw new Error("Vault is locked");
      await saveSecrets(next, masterPassword);
      setSecrets(next);
    },
    [masterPassword],
  );

  const addSecret = useCallback(
    async (data: Omit<Secret, "id" | "createdAt" | "updatedAt">) => {
      const now = Date.now();
      const secret: Secret = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      await persist([...secrets, secret]);
    },
    [secrets, persist],
  );

  const updateSecret = useCallback(
    async (id: string, updates: Partial<Omit<Secret, "id" | "createdAt">>) => {
      const next = secrets.map((s) =>
        s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s,
      );
      await persist(next);
    },
    [secrets, persist],
  );

  const deleteSecret = useCallback(
    async (id: string) => {
      await persist(secrets.filter((s) => s.id !== id));
    },
    [secrets, persist],
  );

  return (
    <VaultContext.Provider
      value={{
        status,
        secrets,
        error,
        createVault,
        unlock,
        lock,
        resetVault,
        addSecret,
        updateSecret,
        deleteSecret,
      }}
    >
      {children}
    </VaultContext.Provider>
  );
}

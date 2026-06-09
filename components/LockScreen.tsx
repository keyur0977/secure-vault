"use client";

import { useState, FormEvent } from "react";
import { useVault } from "./VaultProvider";

export function LockScreen() {
  const { status, unlock, createVault, error, resetVault } = useVault();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [showReset, setShowReset] = useState(false);

  const isNew = status === "empty";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLocalError(null);

    if (isNew) {
      if (password.length < 8) {
        setLocalError("Master password must be at least 8 characters.");
        return;
      }
      if (password !== confirm) {
        setLocalError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);
    try {
      if (isNew) {
        await createVault(password);
      } else {
        await unlock(password);
      }
    } catch {
      // error is surfaced via context
    } finally {
      setLoading(false);
      setPassword("");
      setConfirm("");
    }
  }

  const displayError = localError || error;

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo / title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 mb-4">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">SecureVault</h1>
          <p className="text-gray-400 text-sm mt-1">
            {isNew ? "Create your encrypted vault" : "Enter your master password to unlock"}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-gray-900 rounded-2xl p-6 shadow-xl border border-gray-800 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Master Password
            </label>
            <input
              type="password"
              autoFocus
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter master password"
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-500"
            />
          </div>

          {isNew && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Confirm Password
              </label>
              <input
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Confirm master password"
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-500"
              />
            </div>
          )}

          {displayError && (
            <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-2.5">
              {displayError}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg px-4 py-2.5 text-sm transition-colors"
          >
            {loading ? "Please wait…" : isNew ? "Create Vault" : "Unlock Vault"}
          </button>

          {!isNew && (
            <div className="text-center pt-1">
              {!showReset ? (
                <button
                  type="button"
                  onClick={() => setShowReset(true)}
                  className="text-xs text-gray-500 hover:text-gray-400 transition-colors"
                >
                  Forgot password?
                </button>
              ) : (
                <div className="bg-yellow-950 border border-yellow-800 rounded-lg p-3 text-left">
                  <p className="text-yellow-300 text-xs mb-2">
                    ⚠️ Resetting the vault will permanently delete all stored secrets. This cannot be undone.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={resetVault}
                      className="flex-1 bg-red-700 hover:bg-red-600 text-white text-xs font-medium rounded px-3 py-1.5 transition-colors"
                    >
                      Reset Vault
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowReset(false)}
                      className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-xs font-medium rounded px-3 py-1.5 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </form>

        {/* Security note */}
        <p className="text-center text-xs text-gray-600 mt-4">
          All data is encrypted with AES-256-GCM · Keys never leave your device
        </p>
      </div>
    </div>
  );
}

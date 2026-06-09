"use client";

import { useState } from "react";
import { Secret } from "@/types/vault";
import { useVault } from "./VaultProvider";
import { copyWithAutoClear, CLIPBOARD_CLEAR_SECONDS } from "@/lib/clipboard";

interface Props {
  secret: Secret;
  onEdit: (secret: Secret) => void;
}

type CopiedField = "username" | "password" | null;

export function SecretCard({ secret, onEdit }: Props) {
  const { deleteSecret } = useVault();
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState<CopiedField>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleCopy(field: CopiedField, value: string) {
    await copyWithAutoClear(value, () => {
      setCopied((c) => (c === field ? null : c));
    });
    setCopied(field);
  }

  async function handleDelete() {
    setDeleting(true);
    await deleteSecret(secret.id);
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors group">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Icon with first letter */}
          <div className="w-8 h-8 rounded-lg bg-indigo-900 flex items-center justify-center shrink-0">
            <span className="text-indigo-300 text-sm font-bold uppercase">
              {secret.name[0]}
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="text-white font-medium text-sm truncate">
              {secret.name}
            </h3>
            <p className="text-gray-500 text-xs truncate">{secret.username}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={() => onEdit(secret)}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
            title="Edit"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125"
              />
            </svg>
          </button>
          <button
            onClick={() => setConfirmDelete(true)}
            className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
            title="Delete"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Fields */}
      <div className="space-y-2">
        {/* Username row */}
        <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2">
          <span className="text-xs text-gray-500 w-16 shrink-0">Username</span>
          <span className="flex-1 text-sm text-gray-300 truncate font-mono">
            {secret.username}
          </span>
          <button
            onClick={() => handleCopy("username", secret.username)}
            className={`text-xs shrink-0 px-2 py-0.5 rounded transition-colors ${
              copied === "username"
                ? "bg-green-800 text-green-300"
                : "bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-white"
            }`}
          >
            {copied === "username" ? `✓ ${CLIPBOARD_CLEAR_SECONDS}s` : "Copy"}
          </button>
        </div>

        {/* Password row */}
        <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2">
          <span className="text-xs text-gray-500 w-16 shrink-0">Password</span>
          <span className="flex-1 text-sm text-gray-300 truncate font-mono">
            {showPassword ? secret.password : "••••••••••••"}
          </span>
          <div className="flex gap-1 shrink-0">
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="text-gray-400 hover:text-white transition-colors p-0.5"
              title={showPassword ? "Hide" : "Reveal"}
            >
              {showPassword ? (
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                  />
                </svg>
              ) : (
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              )}
            </button>
            <button
              onClick={() => handleCopy("password", secret.password)}
              className={`text-xs px-2 py-0.5 rounded transition-colors ${
                copied === "password"
                  ? "bg-green-800 text-green-300"
                  : "bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-white"
              }`}
            >
              {copied === "password" ? `✓ ${CLIPBOARD_CLEAR_SECONDS}s` : "Copy"}
            </button>
          </div>
        </div>

        {/* Notes */}
        {secret.notes && (
          <div className="bg-gray-800 rounded-lg px-3 py-2">
            <span className="text-xs text-gray-500 block mb-0.5">Notes</span>
            <p className="text-sm text-gray-400 whitespace-pre-wrap wrap-break-word">
              {secret.notes}
            </p>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="mt-3 bg-red-950 border border-red-800 rounded-lg p-3">
          <p className="text-red-300 text-xs mb-2">
            Delete <strong>{secret.name}</strong>? This cannot be undone.
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 bg-red-700 hover:bg-red-600 text-white text-xs font-medium rounded px-3 py-1.5 transition-colors disabled:opacity-50"
            >
              {deleting ? "Deleting…" : "Delete"}
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-xs font-medium rounded px-3 py-1.5 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

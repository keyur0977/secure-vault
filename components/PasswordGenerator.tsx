"use client";

import { useState, useCallback } from "react";
import { generatePassword, passwordStrength, GeneratorOptions, DEFAULT_OPTIONS } from "@/lib/generator";
import { copyWithAutoClear, CLIPBOARD_CLEAR_SECONDS } from "@/lib/clipboard";

interface Props {
  onUse?: (password: string) => void;
}

export function PasswordGenerator({ onUse }: Props) {
  const [opts, setOpts] = useState<GeneratorOptions>(DEFAULT_OPTIONS);
  const [generated, setGenerated] = useState(() => generatePassword(DEFAULT_OPTIONS));
  const [copied, setCopied] = useState(false);

  const regenerate = useCallback(() => {
    try {
      setGenerated(generatePassword(opts));
      setCopied(false);
    } catch {
      // at least one class must be selected
    }
  }, [opts]);

  const handleCopy = async () => {
    await copyWithAutoClear(generated, () => setCopied(false));
    setCopied(true);
  };

  const toggle = (key: keyof GeneratorOptions) => {
    setOpts((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      // ensure at least one char class stays enabled
      const anyEnabled = next.upper || next.lower || next.digits || next.symbols;
      if (!anyEnabled) return prev;
      return next;
    });
  };

  const strength = passwordStrength(generated);

  return (
    <div className="space-y-4">
      {/* Generated password display */}
      <div className="bg-gray-800 rounded-lg p-3 font-mono text-sm text-white break-all relative min-h-[48px] flex items-center">
        <span className="flex-1 pr-2 select-all">{generated}</span>
      </div>

      {/* Strength bar */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-gray-400">Strength</span>
          <span className="text-xs font-medium" style={{ color: strength.color }}>{strength.label}</span>
        </div>
        <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${(strength.score / 4) * 100}%`, backgroundColor: strength.color }}
          />
        </div>
      </div>

      {/* Length */}
      <div>
        <div className="flex justify-between mb-1">
          <label className="text-xs text-gray-400">Length</label>
          <span className="text-xs text-white font-mono">{opts.length}</span>
        </div>
        <input
          type="range"
          min={8}
          max={64}
          value={opts.length}
          onChange={(e) => setOpts((p) => ({ ...p, length: Number(e.target.value) }))}
          className="w-full accent-indigo-500"
        />
      </div>

      {/* Character classes */}
      <div className="grid grid-cols-2 gap-2">
        {(["upper", "lower", "digits", "symbols"] as const).map((key) => (
          <label key={key} className="flex items-center gap-2 cursor-pointer group">
            <input
              type="checkbox"
              checked={opts[key]}
              onChange={() => toggle(key)}
              className="accent-indigo-500 w-3.5 h-3.5"
            />
            <span className="text-xs text-gray-300 capitalize group-hover:text-white transition-colors">
              {key === "upper" ? "A–Z" : key === "lower" ? "a–z" : key === "digits" ? "0–9" : "Symbols"}
            </span>
          </label>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={regenerate}
          className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-xs font-medium rounded-lg px-3 py-2 transition-colors flex items-center justify-center gap-1.5"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
          Regenerate
        </button>
        <button
          onClick={handleCopy}
          className={`flex-1 text-xs font-medium rounded-lg px-3 py-2 transition-colors flex items-center justify-center gap-1.5 ${
            copied
              ? "bg-green-700 text-white"
              : "bg-gray-700 hover:bg-gray-600 text-white"
          }`}
        >
          {copied ? (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              Copied · clears in {CLIPBOARD_CLEAR_SECONDS}s
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
              </svg>
              Copy
            </>
          )}
        </button>
        {onUse && (
          <button
            onClick={() => onUse(generated)}
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg px-3 py-2 transition-colors"
          >
            Use This
          </button>
        )}
      </div>
    </div>
  );
}

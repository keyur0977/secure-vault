const UPPER   = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER   = "abcdefghijklmnopqrstuvwxyz";
const DIGITS  = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{}|;:,.<>?";

export interface GeneratorOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
}

export const DEFAULT_OPTIONS: GeneratorOptions = {
  length: 20,
  upper: true,
  lower: true,
  digits: true,
  symbols: true,
};

/**
 * Generates a cryptographically random password using crypto.getRandomValues.
 * Guarantees at least one character from each enabled class.
 */
export function generatePassword(opts: GeneratorOptions = DEFAULT_OPTIONS): string {
  const charset = [
    opts.upper   ? UPPER   : "",
    opts.lower   ? LOWER   : "",
    opts.digits  ? DIGITS  : "",
    opts.symbols ? SYMBOLS : "",
  ].join("");

  if (!charset) throw new Error("At least one character class must be selected.");

  const required: string[] = [];
  if (opts.upper)   required.push(randomChar(UPPER));
  if (opts.lower)   required.push(randomChar(LOWER));
  if (opts.digits)  required.push(randomChar(DIGITS));
  if (opts.symbols) required.push(randomChar(SYMBOLS));

  const rest = Array.from({ length: opts.length - required.length }, () =>
    randomChar(charset)
  );

  // Shuffle using Fisher-Yates with crypto randomness
  const all = [...required, ...rest];
  for (let i = all.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [all[i], all[j]] = [all[j], all[i]];
  }

  return all.join("");
}

function randomChar(charset: string): string {
  return charset[randomInt(charset.length)];
}

function randomInt(max: number): number {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] % max;
}

/** Assess password strength: 0 (weak) – 4 (very strong) */
export function passwordStrength(password: string): { score: number; label: string; color: string } {
  let score = 0;
  if (password.length >= 12) score++;
  if (password.length >= 20) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { label: "Very Weak", color: "#ef4444" },
    { label: "Weak",      color: "#f97316" },
    { label: "Fair",      color: "#eab308" },
    { label: "Strong",    color: "#22c55e" },
    { label: "Very Strong", color: "#10b981" },
  ];
  const capped = Math.min(score, 4);
  return { score: capped, ...levels[capped] };
}

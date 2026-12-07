// Validation helpers synchronized verbatim with firebase-blueprint.json & firestore.rules

export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  MONTH_KEY_PATTERN: /^[0-9]{4}-[0-9]{2}$/,
  PHONE_PATTERN: /^[0-9+\-\s()]{6,24}$/,
  MAX_ID: 128,
  MAX_NAME: 120,
  MAX_EMAIL: 200,
  MAX_URL: 2048,
  MAX_SHORT_TEXT: 400,
  MAX_LONG_TEXT: 3000,
  MAX_NOTICE_CONTENT: 4000,
  MAX_MESSAGE: 2000,
  MAX_TRX_ID: 64,
  MIN_TRX_ID: 4,
} as const;

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function isValidMonthKey(value: string): boolean {
  return BLUEPRINT_LIMITS.MONTH_KEY_PATTERN.test(value.trim());
}

export function isValidPhone(value: string): boolean {
  return BLUEPRINT_LIMITS.PHONE_PATTERN.test(value.trim());
}

export function isValidTrxId(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length >= BLUEPRINT_LIMITS.MIN_TRX_ID && trimmed.length <= BLUEPRINT_LIMITS.MAX_TRX_ID;
}

export function generateSafeDocId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32);
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 12);
  return `${cleanPrefix}_${Date.now()}_${randomPart}`.slice(0, BLUEPRINT_LIMITS.MAX_ID);
}

export function toBengaliDigits(input: string | number): string {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(input).replace(/\d/g, (digit) => bnDigits[Number(digit)] ?? digit);
}

export function formatBengaliAmount(amount: number): string {
  const safeNum = Number.isFinite(amount) ? Math.round(amount) : 0;
  return toBengaliDigits(safeNum.toLocaleString('en-IN'));
}

export function maskTrxId(trxId: string): string {
  const clean = trxId.trim();
  if (clean.length <= 4) return '****';
  return `${clean.slice(0, 2)}****${clean.slice(-2)}`;
}

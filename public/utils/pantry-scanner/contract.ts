import { normalizeBarcode } from './barcode.ts';

export type ScannerUnit = 'pcs' | 'g' | 'kg' | 'ml' | 'l' | 'pkg' | 'can' | 'bottle' | 'jar' | 'bag';
export type ScannerSource = 'local' | 'off' | 'unknown';
export type ScannerInput = Record<string, unknown>;
export type ScannerPrefill = { name?: string; quantity?: number; unit?: ScannerUnit };
export type ScannerResult = ScannerPrefill & { version: 1; barcode: string; source: ScannerSource; remember: boolean };

// Matches Yuvomi v2.100.0 public/shared/pantry-units.js and server/api/formats.ts.
export const MAX_NAME_LENGTH = 200;
export const MAX_QUANTITY = 1_000_000;
export const UNITS = Object.freeze(['pcs', 'g', 'kg', 'ml', 'l', 'pkg', 'can', 'bottle', 'jar', 'bag']);
const unitSet = new Set(UNITS);
const sourceSet = new Set(['local', 'off', 'unknown']);
const resultFields = new Set(['version', 'barcode', 'source', 'name', 'quantity', 'unit', 'remember']);

export function normalizeName(value: unknown) {
  if (typeof value !== 'string') return null;
  const name = value.trim().replace(/\s+/gu, ' ');
  return name.length > 0 && name.length <= MAX_NAME_LENGTH && !/[\x00-\x1f\x7f]/u.test(name)
    ? name : null;
}

/** A positive quantity representable by Yuvomi; zero is not a package size. */
export function normalizePackQuantity(value: unknown) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0 || value > MAX_QUANTITY) return null;
  const rounded = Math.round(value * 100) / 100;
  return rounded > 0 ? rounded : null;
}

export function isUnit(value: unknown): value is ScannerUnit {
  return unitSet.has(value as ScannerUnit);
}

/** Validate untrusted data from either the extension or the same-tab storage. */
export function validateResult(value: ScannerInput | null | undefined): ScannerResult | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  if (Object.keys(value).some((key) => !resultFields.has(key))) return null;
  const barcode = normalizeBarcode(value.barcode);
  if (value.version !== 1 || !barcode || !sourceSet.has(value.source as ScannerSource) || typeof value.remember !== 'boolean') return null;

  const result: ScannerResult = { version: 1, barcode, source: value.source as ScannerSource, remember: value.remember };
  if (Object.hasOwn(value, 'name')) {
    const name = normalizeName(value.name);
    if (!name) return null;
    result.name = name;
  }
  if (Object.hasOwn(value, 'unit')) {
    if (!isUnit(value.unit)) return null;
    result.unit = value.unit;
  }
  if (Object.hasOwn(value, 'quantity')) {
    const quantity = normalizePackQuantity(value.quantity);
    if (quantity === null || !result.unit) return null;
    result.quantity = quantity;
  }
  return result;
}

/** Only these properties can ever reach the native creation dialog. */
export function nativePrefill(result: ScannerInput | null | undefined): ScannerPrefill | null {
  const valid = validateResult(result);
  if (!valid) return null;
  const prefill: ScannerPrefill = {};
  for (const key of ['name', 'quantity', 'unit']) {
    if (Object.hasOwn(valid, key)) (prefill as Record<string, unknown>)[key] = (valid as Record<string, unknown>)[key];
  }
  return prefill;
}

/**
 * Called only after a successful native POST, with its returned item. The
 * scanner's opt-in must explain that the confirmed quantity is ONE package.
 * The lot's location, expiry, notes and minimum never enter the catalog.
 */
export function associationAfterCreate(result: ScannerInput | null | undefined, confirmedItem: { name?: unknown; unit?: unknown; quantity?: unknown } | null | undefined) {
  const valid = validateResult(result);
  if (!valid?.remember || !confirmedItem || typeof confirmedItem !== 'object') return null;
  const name = normalizeName(confirmedItem.name);
  const unit = confirmedItem.unit;
  if (!name || !isUnit(unit)) return null;
  const quantity = normalizePackQuantity(confirmedItem.quantity);
  return { barcode: valid.barcode, name, unit, quantity };
}

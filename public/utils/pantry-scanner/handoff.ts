import { validateResult } from './contract.ts';
import type { ScannerInput } from './contract.ts';

export const HANDOFF_KEYS = Object.freeze({
  launch: 'yuvomi:pantry-scanner:launch:v1',
  result: 'yuvomi:pantry-scanner:result:v1',
});
export const HANDOFF_TTL_MS = 5 * 60 * 1000;

function validUser(userId: unknown): userId is number {
  return Number.isSafeInteger(userId) && (userId as number) > 0;
}

function validId(id: unknown): id is string {
  return typeof id === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
}

function validTime(time: unknown): time is number {
  return Number.isSafeInteger(time) && (time as number) >= 0;
}

function read(storage: Storage, key: string) {
  try { return JSON.parse(storage.getItem(key)!); } catch { return null; }
}

function clear(storage: Storage) {
  storage.removeItem(HANDOFF_KEYS.result);
  storage.removeItem(HANDOFF_KEYS.launch);
}

/** Call from the native toolbar, in the same tab, immediately before navigation. */
export function startLaunch(storage: Storage, userId: unknown, { now = Date.now(), requestId = crypto.randomUUID() } = {}) {
  if (!validUser(userId) || !validId(requestId) || !validTime(now)) return null;
  const launch = { version: 1, userId, requestId, startedAt: now };
  try {
    clear(storage);
    storage.setItem(HANDOFF_KEYS.launch, JSON.stringify(launch));
    return launch;
  } catch { return null; }
}

/** Standalone module installs have no pending launch (and cannot open the native dialog). */
export function pendingLaunch(storage: Storage, userId: unknown, now = Date.now()) {
  const launch = read(storage, HANDOFF_KEYS.launch);
  if (!validUser(userId) || !validTime(now) || launch?.version !== 1 || launch.userId !== userId
    || !validId(launch.requestId) || !validTime(launch.startedAt)
    || launch.startedAt > now || now - launch.startedAt >= HANDOFF_TTL_MS) return null;
  return { version: 1, userId, requestId: launch.requestId, startedAt: launch.startedAt };
}

/** The module writes the validated result once before returning to /pantry. */
export function submitResult(storage: Storage, userId: unknown, value: ScannerInput | null | undefined, now = Date.now()) {
  const launch = pendingLaunch(storage, userId, now);
  const result = validateResult(value);
  if (!launch || !result) return false;
  try {
    if (storage.getItem(HANDOFF_KEYS.result) !== null) return false;
    storage.setItem(HANDOFF_KEYS.result, JSON.stringify({
      version: 1, userId, requestId: launch.requestId, result,
    }));
    return true;
  } catch { return false; }
}

/** Core calls this AFTER loading Pantry data and independently rechecking permissions. */
export function consumeResult(storage: Storage, userId: unknown, now = Date.now()) {
  const launch = pendingLaunch(storage, userId, now);
  const envelope = read(storage, HANDOFF_KEYS.result);
  // Consume even invalid/expired values. Back, cancel or a reload won't re-open it.
  try { clear(storage); } catch { return null; }
  if (!launch || envelope?.version !== 1 || envelope.userId !== userId || envelope.requestId !== launch.requestId) return null;
  return validateResult(envelope.result);
}

export function cancelLaunch(storage: Storage) {
  try { clear(storage); return true; } catch { return false; }
}

/** Optional Pantry Scanner integration; independent extension owns lookup and camera. */
import { api } from '/api.js';
import { t } from '/i18n.js';
import { getPermissions } from '/permissions.js';
import { getExtensionModules } from '/utils/extension-widgets.js';
import { navigate } from '/shell/navigation.ts';
import { nativePrefill, associationAfterCreate } from './pantry-scanner/contract.js';
import { startLaunch, consumeResult } from './pantry-scanner/handoff.js';

const PREFIX = '/api/extensions/pantry-scanner';
const KEY = 'ext:pantry-scanner';
// These keys belong to the independently installed module's locale catalog,
// not core locale files. Resolve their fully qualified runtime key.
function label(key) {
  const fullKey = 'extensions.pantry-scanner.' + key;
  return t(fullKey);
}

function permitted(modules, permissions) {
  return Array.isArray(modules) && modules.some((module) => module?.id === 'pantry-scanner'
    && module.enabled === true && module.status === 'enabled' && module.route?.path === '/m/pantry-scanner'
    && module.capabilities?.permissionModuleKey === KEY && module.capabilities?.apiPrefix === PREFIX)
    && permissions?.modules?.pantry === 'write' && permissions.modules[KEY] === 'write';
}

/** The normal Pantry is unchanged when the module or rights are absent. */
export function canScanPantry(user) {
  return Number.isSafeInteger(user?.id) && user.id > 0
    && permitted(getExtensionModules(), getPermissions());
}

export function scannerButtonLabel() {
  const value = label('launch');
  // Module locale files may not be ready; core's existing translated name is a safe fallback.
  return value === 'extensions.pantry-scanner.launch'
    ? getExtensionModules().find((module) => module.id === 'pantry-scanner')?.name || t('common.add')
    : value;
}

function toast(key) {
  // Association failure is never a Pantry save failure (and must not encourage a retry).
  window.yuvomi?.showToast(label(key), 'danger');
}

export function launchScanner(user) {
  if (!canScanPantry(user)) return;
  try {
    if (!startLaunch(window.sessionStorage, user.id)) throw new Error('Storage unavailable');
    void navigate('/m/pantry-scanner');
  } catch {
    toast('storageError');
  }
}

/** Consume once after Pantry loaded; re-read actual rights and module status before opening. */
export function consumeScannerResult(user) {
  try { return consumeResult(window.sessionStorage, user?.id); } catch { return null; }
}

export async function authorizeScannerResult(result, user, signal) {
  if (!result || signal?.aborted || !canScanPantry(user)) return null;
  try {
    const listing = await api.getWithSource('/modules');
    if (signal?.aborted || listing.fromCache) return null;
    const me = await api.getWithSource('/auth/me');
    if (signal?.aborted || me.fromCache || me.data?.user?.id !== user.id
      || !permitted(listing.data?.data, me.data?.permissions)) return null;
    return result;
  } catch {
    return null;
  }
}

export { nativePrefill };

/** Call only after native POST success. Its failure cannot reject or retry the Pantry save. */
export async function rememberScannerResult(result, confirmedItem, userId) {
  const association = associationAfterCreate(result, confirmedItem);
  if (!association) return;
  try {
    const csrf = await fetch(PREFIX + '/csrf', {
      credentials: 'same-origin', cache: 'no-store', redirect: 'error',
      signal: AbortSignal.timeout(5000), headers: { accept: 'application/json' },
    });
    if (!csrf.ok) throw new Error('CSRF unavailable');
    const { token, userId: authenticatedUser } = await csrf.json();
    if (authenticatedUser !== userId || typeof token !== 'string' || !token) throw new Error('Session changed');
    const { barcode, ...body } = association;
    const response = await fetch(PREFIX + '/associations/' + barcode, {
      method: 'PUT', credentials: 'same-origin', cache: 'no-store', redirect: 'error',
      signal: AbortSignal.timeout(5000), headers: {
        'content-type': 'application/json', 'x-pantry-scanner-csrf': token,
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error('Association not saved');
  } catch {
    toast('associationFailed');
  }
}

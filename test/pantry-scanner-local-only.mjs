/** Preload for the optional scanner integration test: never send data to external services. */
import http from 'node:http';
import https from 'node:https';
import { syncBuiltinESMExports } from 'node:module';
const allowed = (hostname) => ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(hostname);
const originalFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (!allowed(url.hostname)) return Promise.reject(new Error('External network disabled for scanner test'));
  return originalFetch(input, { ...init, redirect: 'error' });
};
for (const mod of [http, https]) {
  const originalRequest = mod.request;
  const originalGet = mod.get;
  function check(input, options) {
    const hostname = typeof input === 'string' || input instanceof URL ? new URL(input).hostname
      : input?.hostname || input?.host || options?.hostname || options?.host || 'localhost';
    if (!allowed(hostname)) throw new Error('External network disabled for scanner test');
  }
  mod.request = function (input, options, callback) { check(input, options); return originalRequest.apply(this, arguments); };
  mod.get = function (input, options, callback) { check(input, options); return originalGet.apply(this, arguments); };
}
syncBuiltinESMExports();

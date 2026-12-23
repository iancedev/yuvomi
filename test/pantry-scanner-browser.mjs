/**
 * Optional integration test against the actual v2.100.0 server, DB and native
 * Pantry page. Requires the independently built module at MODULES_DIR/pantry-scanner.
 * Sidecar transport is intercepted; live HTTPS proxy and mobile camera are separate tests.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startHarness, openPage, gotoRoute, clickPastDeadTime } from './document-guards-harness.js';

if (!process.env.MODULES_DIR || !existsSync(join(process.env.MODULES_DIR, 'pantry-scanner', 'index.js')))
  throw new Error('Set MODULES_DIR to a directory containing the built pantry-scanner module');
// The harness seeds demo data, including a fixed public Dortmund weather location.
// Block all non-loopback HTTP(S) fetches in the child server and seed process.
process.env.NODE_OPTIONS = '--import=' + fileURLToPath(new URL('./pantry-scanner-local-only.mjs', import.meta.url));
process.env.DB_PATH = ':memory:';
const harness = await startHarness();
try {
  let userId;
  let nativePosts = 0;
  let associationWrites = 0;
  let remembered;
  const barcode = '4006381333931';
  const page = await openPage(harness, {
    locale: 'en',
    requestInterceptor(req) {
      const url = new URL(req.url());
      if (!['127.0.0.1','localhost','[::1]'].includes(url.hostname)) {
        void req.abort(); return true;
      }
      const path = url.pathname;
      if (path.startsWith('/api/v1/weather')) {
        void req.respond({status:503,contentType:'application/json',body:'{}'});
        return true;
      }
      if (path === '/api/v1/pantry' && req.method() === 'POST') nativePosts++;
      if (!path.startsWith('/api/extensions/pantry-scanner/')) return false;
      const send = (data, status = 200) => req.respond({ status, contentType: 'application/json', body: JSON.stringify(data) });
      if (path.endsWith('/lookup')) {
        void send({ barcode, source: 'off', suggestion: { name: 'Scanner integration test', quantity: 500, unit: 'g' } });
        return true;
      }
      if (path.endsWith('/csrf')) {
        void send({ token: 'test-token', userId });
        return true;
      }
      if (path.endsWith('/associations/' + barcode) && req.method() === 'PUT') {
        associationWrites++;
        remembered = JSON.parse(req.postData());
        void send({ association: { barcode, ...remembered } });
        return true;
      }
      void send({}, 404);
      return true;
    },
  });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  const me = await page.evaluate(async () => (await import('/api.js')).api.get('/auth/me'));
  userId = me.user.id;
  assert.equal(me.permissions.modules.pantry, 'write');
  assert.equal(me.permissions.modules['ext:pantry-scanner'], 'write');
  const getItems = () => page.evaluate(async () => (await import('/api.js')).api.get('/pantry'));
  const checkNoWrites = () => { assert.equal(nativePosts, 0); assert.equal(associationWrites, 0); };
  await gotoRoute(page, '/pantry');
  await page.waitForSelector('[data-action="scan-barcode"]', {visible:true});
  // Native manual create remains blank with its original defaults.
  await page.click('#fab-new-pantry-item');
  await page.waitForSelector('#pantry-name', {visible:true});
  assert.equal(await page.$eval('#pantry-name', el => el.value), '');
  assert.equal(await page.$eval('#pantry-quantity', el => el.value), '1');
  await clickPastDeadTime(page, '#shared-modal-overlay [data-action="close-modal"]');
  await page.waitForSelector('#pantry-name', {hidden:true});
  checkNoWrites();

  const scan = async () => {
    await page.click('[data-action="scan-barcode"]');
    await page.waitForSelector('#pantry-scanner-barcode', {visible:true});
    await page.type('#pantry-scanner-barcode', barcode);
    await page.click('.scanner-manual button[type="submit"]');
    await page.waitForFunction(() => document.querySelector('.scanner-name')?.textContent === 'Scanner integration test');
    await page.click('.scanner-remember input');
    await page.click('.scanner-actions .btn--primary');
    await page.waitForSelector('#pantry-name', {visible:true});
    assert.equal(await page.$eval('#pantry-name', el => el.value), 'Scanner integration test');
    assert.equal(await page.$eval('#pantry-quantity', el => el.value), '500');
    assert.equal(await page.$eval('#pantry-unit', el => el.value), 'g');
    assert.equal(await page.$eval('#pantry-expires', el => el.value), '');
    assert.equal(await page.$eval('#pantry-min', el => el.value), '');
  };
  await scan();
  checkNoWrites();
  await clickPastDeadTime(page, '#shared-modal-overlay [data-action="close-modal"]');
  await page.waitForSelector('#pantry-name', {hidden:true});
  await gotoRoute(page, '/pantry');
  assert.equal(await page.$('#pantry-name'), null);
  checkNoWrites();

  const before = (await getItems()).data.length;
  await scan();
  await page.$eval('#pantry-name', el => { el.value = 'Scanner confirmed test'; el.dispatchEvent(new Event('input',{bubbles:true})); });
  await page.$eval('#pantry-quantity', el => { el.value = '750'; el.dispatchEvent(new Event('input',{bubbles:true})); });
  const completed = page.waitForResponse(r => r.url().endsWith('/api/v1/pantry') && r.request().method()==='POST' && r.status()===201);
  await clickPastDeadTime(page, '#pantry-save');
  await completed;
  await page.waitForSelector('#pantry-name', {hidden:true});
  for (let i=0;i<50 && associationWrites===0;i++) await new Promise(r=>setTimeout(r,100));
  assert.equal(nativePosts,1);
  assert.equal(associationWrites,1);
  assert.deepEqual(remembered,{name:'Scanner confirmed test',unit:'g',quantity:750});
  const after = await getItems();
  assert.equal(after.data.length,before+1);
  assert.equal(after.data.filter(item=>item.name==='Scanner confirmed test').length,1);
  await gotoRoute(page,'/pantry');
  assert.equal(await page.$('#pantry-name'),null);
  await page.evaluate(async () => (await import('/api.js')).api.patch('/modules/pantry-scanner', { enabled: false }));
  await gotoRoute(page,'/pantry');
  assert.equal(await page.$('[data-action="scan-barcode"]'),null);
  await page.click('#fab-new-pantry-item');
  await page.waitForSelector('#pantry-name',{visible:true});
  assert.equal(await page.$eval('#pantry-name',el=>el.value),'');
  await clickPastDeadTime(page,'#shared-modal-overlay [data-action="close-modal"]');
  assert.equal(nativePosts,1);
  assert.deepEqual(errors,[]);
  console.log('Native Pantry integration OK: real authenticated app, manual defaults, confirmed scanner prefill, cancel, one POST, remembered edited values.');
} finally {
  await harness.close();
}

const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');
const { LocalStoreBuffer } = require('../agent/local-store.js');

const TEST_DIR = path.join(__dirname, 'temp_local_store');

test('LocalStoreBuffer: encola eventos localmente cuando no hay internet y los recupera', () => {
  const store = new LocalStoreBuffer(TEST_DIR);
  store.clearAll();

  const id1 = store.enqueueEvent({ isIdle: false, app: 'EXCEL.EXE', durationSeconds: 60 });
  const id2 = store.enqueueEvent({ isIdle: true, app: 'Pantalla Bloqueada', durationSeconds: 300 });

  const pending = store.getPendingEvents();
  assert.strictEqual(pending.length, 2, 'Debe haber 2 eventos encolados en el buffer offline');
  assert.strictEqual(pending[0].id, id1);
  assert.strictEqual(pending[1].id, id2);

  // Simular sincronización exitosa a la nube
  store.markBatchSynced([id1]);
  const afterSync = store.getPendingEvents();
  assert.strictEqual(afterSync.length, 1, 'Debe quedar solo 1 evento pendiente');
  assert.strictEqual(afterSync[0].id, id2);

  // Limpiar
  store.clearAll();
  if (fs.existsSync(TEST_DIR)) {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  }
});

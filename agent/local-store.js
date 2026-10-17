/**
 * ChronoWork Workstation Agent - Local Store & Forward Buffer
 * Permite almacenar telemetría de teletrabajo de forma local y segura
 * durante cortes de conexión a internet, garantizando sincronización sin pérdida de datos.
 */

const fs = require('fs');
const path = require('path');

class LocalStoreBuffer {
  constructor(storageDir = path.join(__dirname, 'data')) {
    this.storageDir = storageDir;
    this.bufferFilePath = path.join(this.storageDir, 'telemetry_buffer.jsonl');
    this.ensureStorageExists();
  }

  ensureStorageExists() {
    if (!fs.existsSync(this.storageDir)) {
      fs.mkdirSync(this.storageDir, { recursive: true });
    }
  }

  /**
   * Encola un evento de actividad en el almacenamiento local seguro
   */
  enqueueEvent(event) {
    const record = {
      id: `EVT-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      recordedAt: new Date().toISOString(),
      payload: event,
      synced: false
    };

    const line = JSON.stringify(record) + '\n';
    fs.appendFileSync(this.bufferFilePath, line, 'utf8');
    return record.id;
  }

  /**
   * Obtiene la cantidad de eventos pendientes por sincronizar
   */
  getPendingEvents() {
    if (!fs.existsSync(this.bufferFilePath)) return [];
    
    const lines = fs.readFileSync(this.bufferFilePath, 'utf8').split('\n').filter(Boolean);
    const events = [];
    
    for (const line of lines) {
      try {
        const parsed = JSON.parse(line);
        if (!parsed.synced) {
          events.push(parsed);
        }
      } catch (err) {
        // Ignorar líneas corruptas
      }
    }

    return events;
  }

  /**
   * Marca eventos como sincronizados o limpia el buffer tras un envío exitoso a la nube
   */
  markBatchSynced(syncedIds) {
    if (!fs.existsSync(this.bufferFilePath)) return;

    const idSet = new Set(syncedIds);
    const lines = fs.readFileSync(this.bufferFilePath, 'utf8').split('\n').filter(Boolean);
    const remaining = [];

    for (const line of lines) {
      try {
        const parsed = JSON.parse(line);
        if (!idSet.has(parsed.id)) {
          remaining.push(parsed);
        }
      } catch (err) {
        // Ignorar
      }
    }

    const newContent = remaining.map(e => JSON.stringify(e)).join('\n') + (remaining.length ? '\n' : '');
    fs.writeFileSync(this.bufferFilePath, newContent, 'utf8');
  }

  clearAll() {
    if (fs.existsSync(this.bufferFilePath)) {
      fs.unlinkSync(this.bufferFilePath);
    }
  }
}

module.exports = { LocalStoreBuffer };

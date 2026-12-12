// Simula PluginAPI para comprobar que el botón alterna la vista y que se recuerda.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const code = readFileSync(new URL('../src/plugin.js', import.meta.url), 'utf8');
const tick = () => new Promise((r) => setTimeout(r, 0));

async function boot(stored, lang) {
  const calls = [], store = { view: stored ?? null };
  const api = {
    Hooks: { WORK_CONTEXT_CHANGE: 'workContextChange' },
    showInWorkContext: () => calls.push('show'),
    closeWorkContextView: () => calls.push('close'),
    registerWorkContextHeaderButton: (cfg) => (api.button = cfg),
    registerHook: (name, fn) => (api.hook = fn),
    persistDataSynced: async (data, key) => { store[key] = data; },
    loadSyncedData: async (key) => store[key],
    getActiveWorkContext: async () => ({ id: 'TODAY', type: 'TODAY' }),
  };
  if (lang) api.getCurrentLanguage = () => lang;
  new Function('PluginAPI', code)(api);
  await tick(); await tick();
  return { api, calls, store };
}

let { api, calls, store } = await boot();
assert.deepEqual(calls, [], 'apagado al inicio no toca la vista');
assert.deepEqual(api.button.showFor, ['PROJECT', 'TODAY']);
api.button.onClick({ id: 'TODAY', type: 'TODAY' }); await tick();
assert.deepEqual(calls, ['show']);
assert.equal(store.view, '{"isOn":true}');
api.hook({ id: 'X', type: 'TAG' });
api.hook({ id: 'P', type: 'PROJECT' });
assert.deepEqual(calls, ['show', 'close', 'show'], 'en etiquetas normales vuelve a la lista');
api.button.onClick({ id: 'P', type: 'PROJECT' });
assert.deepEqual(calls.at(-1), 'close');

({ calls } = await boot('{"isOn":true}'));
assert.deepEqual(calls, ['show'], 'si quedó activo, se abre al iniciar SP');
// La etiqueta sigue el idioma de SP, no el del sistema.
assert.equal((await boot(null, 'es')).api.button.label, 'Reporte diario');
assert.equal((await boot(null, 'en')).api.button.label, 'Daily report');
console.log('plugin.js tests OK');

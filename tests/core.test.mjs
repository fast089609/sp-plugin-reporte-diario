// Ejecuta la lógica del plugin (entre CORE-START y CORE-END de index.html) contra un backup de SP.
// Uso: node tests/core.test.mjs [backup.json] [AAAA-MM-DD]
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
const core = html.split('// CORE-START')[1].split('// CORE-END')[0];
const api = new Function(`${core}; return { buildModel, toMarkdown, toHtml, summarize, dayStr, STRINGS };`)();

const ms = (s) => new Date(s).getTime();
const tasks = [
  { id: 'vieja', title: 'Pendiente vieja', isDone: false, created: ms('2026-11-20T09:00'), subTaskIds: [], notes: '' },
  { id: 'p', title: 'Seguridad', isDone: false, created: ms('2026-12-06T09:00'), subTaskIds: ['s1', 's2', 's3'], notes: 'nota padre', projectId: 'P' },
  { id: 's1', title: 'Hecha ayer', isDone: true, doneOn: ms('2026-12-06T10:00'), parentId: 'p', subTaskIds: [] },
  { id: 's2', title: 'Hecha hoy', isDone: true, doneOn: ms('2026-12-07T11:00'), parentId: 'p', subTaskIds: [], notes: 'detalle\n\nmás', timeSpentOnDay: { '2026-12-07': 5400000 } },
  { id: 's3', title: 'Sin terminar', isDone: false, parentId: 'p', subTaskIds: [], timeSpentOnDay: { '2026-12-07': 600000 } },
  { id: 'a', title: 'Archivada hoy', isDone: true, doneOn: ms('2026-12-07T08:00'), created: ms('2026-12-07T07:00'), subTaskIds: [] },
];
const o = { day: '2026-12-07', onlyDone: true, notes: true, group: false, time: false, offsetMs: 0 };
let md = api.toMarkdown(api.buildModel(tasks, [], o), o);
assert.equal(md, '# Reporte 07/12/2026\n\n- Seguridad\n\t> nota padre\n\t- Hecha hoy\n\t\t> detalle\n\t\t>\n\t\t> más\n- Archivada hoy\n');
md = api.toMarkdown(api.buildModel(tasks, [{ id: 'P', title: 'Trabajo' }], { ...o, onlyDone: false, group: true, time: true }), { ...o, onlyDone: false, group: true, time: true });
assert.match(md, /## Trabajo/);
assert.match(md, /Sin terminar \(10m\)/);
assert.doesNotMatch(md, /Hecha ayer|Pendiente vieja/);
assert.match(api.toHtml(api.buildModel(tasks, [], o), o), /<ul><li>Seguridad.*<ul><li>Hecha hoy/);
const en = { ...o, lang: 'en', time: true, group: true };
const mdEn = api.toMarkdown(api.buildModel(tasks, [], en), en);
assert.match(mdEn, /^# Report 2026-12-07\n/);
assert.match(mdEn, /## No project/);
assert.match(mdEn, /\*\*Total time:\*\* 1h 30m/);
for (const k of Object.keys(api.STRINGS.es)) assert.ok(k in api.STRINGS.en, `falta traducción EN: ${k}`);
for (const k of Object.keys(api.STRINGS.en)) assert.ok(k in api.STRINGS.es, `falta traducción ES: ${k}`);
console.log('Unit tests OK');

const file = process.argv[2];
if (file) {
  const raw = JSON.parse(readFileSync(file, 'utf8'));
  const d = raw.task ? raw : raw.data;
  const list = (s) => (s ? s.ids.map((id) => s.entities[id]) : []);
  const all = [...list(d.task), ...list(d.archiveYoung?.task), ...list(d.archiveOld?.task)];
  const projects = Object.values(d.project.entities);
  const day = process.argv[3] || api.dayStr(Date.now(), 0);
  const opts = { ...o, day };
  const model = api.buildModel(all, projects, opts);
  console.log(api.summarize(model));
  console.log(api.toMarkdown(model, opts));
}

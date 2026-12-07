# Daily Report / Reporte diario — Super Productivity plugin

*[Español abajo](#español)*

Builds your daily report from the tasks you finished in [Super Productivity](https://super-productivity.com)
and copies it **keeping its structure**, ready to paste into Word, Google Docs, Teams, email or a Markdown file.

## Features
- **Full-screen view**: a *Daily report* button in the header of *Today* and of every project swaps the
  task list for the report (click again to go back). The state is remembered.
- **Pick the day**: ◀ / ▶, a date picker and *Today*. Past days work too — archived tasks
  (after *Finish day*) are included.
- **What counts for a day**: tasks and subtasks marked done that day. A parent task is shown when any of its
  subtasks was done that day, and only those subtasks are listed. Uncheck *Done only* to also include
  tasks with time tracked or planned for that day.
- **Options**: notes, group by project, time tracked (per task and total). Saved between sessions.
- **Copy formatted** (real nested lists, keeps bullets and levels), **Copy Markdown** (tab-indented,
  notes as `>` quotes) and **Download .md**. The Markdown tab is editable before copying.
- Updates live when tasks change. English and Spanish UI (follows the app language).

## Install
1. Download `reporte-diario-<version>.zip` from [Releases](../../releases).
2. In Super Productivity: *Settings → Plugins → Install from file* and pick the zip.
3. Open *Today* or a project and click the *Daily report* button in the header.

Requires Super Productivity 20.3 or newer. The plugin only reads your tasks and projects;
it sends nothing anywhere.

## Development
```bash
./build.sh          # runs the tests and writes dist/reporte-diario-<version>.zip
node tests/core.test.mjs path/to/sp-backup.json 2026-12-07   # print a report from a backup
```
`src/index.html` holds the UI and the report logic (between `CORE-START` / `CORE-END`, tested in Node);
`src/plugin.js` registers the header button.

## Español

Genera el reporte del día a partir de las tareas terminadas en Super Productivity y lo copia
**conservando la estructura** (viñetas y niveles) para Word, Google Docs, Teams, correo o Markdown.

- Botón **Reporte diario** en la cabecera de *Hoy* y de cada proyecto: muestra el reporte a pantalla completa.
- Cualquier día, incluidas las tareas archivadas con *Terminar día*.
- Una tarea padre aparece si ella o alguna subtarea se terminó ese día; solo se listan esas subtareas.
- Opciones: notas, agrupar por proyecto, tiempo registrado. *Solo terminadas* desmarcado incluye
  también lo trabajado o planificado ese día.
- **Copiar con formato**, **Copiar Markdown** y **Descargar .md**.

**Instalar:** descarga el zip de [Releases](../../releases) → *Ajustes → Plugins → Instalar desde archivo*.

## License
MIT

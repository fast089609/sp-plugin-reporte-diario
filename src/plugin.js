// Host side: header button on Today/projects that swaps the task list for the report
// view (like Doc Mode). The on/off state is remembered.
(function () {
  const VIEW_KEY = 'view';
  let isOn = false;

  function apply(ctx) {
    if (isOn && ctx && (ctx.type === 'PROJECT' || ctx.type === 'TODAY')) {
      PluginAPI.showInWorkContext();
    } else {
      PluginAPI.closeWorkContextView();
    }
  }

  async function save() {
    try {
      await PluginAPI.persistDataSynced(JSON.stringify({ isOn }), VIEW_KEY);
    } catch (e) {
      PluginAPI.log && PluginAPI.log.warn('reporte-diario: could not save view state', e);
    }
  }

  PluginAPI.registerWorkContextHeaderButton({
    label: String((PluginAPI.cfg && PluginAPI.cfg.lang) || navigator.language || '').toLowerCase().startsWith('es')
      ? 'Reporte diario'
      : 'Daily report',
    icon: 'checklist',
    showFor: ['PROJECT', 'TODAY'],
    onClick: (ctx) => {
      isOn = !isOn;
      apply(ctx);
      void save();
    },
  });

  PluginAPI.registerHook(PluginAPI.Hooks.WORK_CONTEXT_CHANGE, (ctx) => apply(ctx));

  (async () => {
    try {
      const saved = JSON.parse((await PluginAPI.loadSyncedData(VIEW_KEY)) || '{}');
      isOn = saved.isOn === true;
    } catch (_) {
      isOn = false;
    }
    if (isOn) apply(await PluginAPI.getActiveWorkContext());
  })();
})();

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

  // SP's language (getCurrentLanguage is synchronous on the host side); cfg.lang is { code }.
  function appLang() {
    try {
      const code = typeof PluginAPI.getCurrentLanguage === 'function' ? PluginAPI.getCurrentLanguage() : null;
      if (typeof code === 'string' && code) return code;
    } catch (_) {}
    const cfgLang = PluginAPI.cfg && PluginAPI.cfg.lang;
    return (cfgLang && (cfgLang.code || (typeof cfgLang === 'string' && cfgLang))) || navigator.language || '';
  }

  PluginAPI.registerWorkContextHeaderButton({
    label: String(appLang()).toLowerCase().startsWith('es') ? 'Reporte diario' : 'Daily report',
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

// Only retain native UI controls. Never pass Telegram credentials to the demo.
(() => {
  const app = window.Telegram?.WebApp;
  try {
    app?.ready();
    app?.expand();
    app?.setHeaderColor?.('#050505');
    app?.setBackgroundColor?.('#050505');
    if (app?.initData) window.demoNative = app;
  } catch {}
  window.Telegram = {};
})();

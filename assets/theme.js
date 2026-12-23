/* Theme handling for every page that uses assets/site.css.
   Load it in <head>, before the stylesheet and without async/defer, so the theme is set
   before the first paint and no white background flashes.

   Modes: "dark" (default for first-time visitors), "light" and "system" (follows the device).
   The choice is kept in localStorage under "theme", so it carries across pages and visits.
   A ?theme=dark|light|system URL parameter overrides it and is remembered the same way. */
(function () {
  var KEY = 'theme';
  var MODES = ['dark', 'light', 'system'];
  var NAMES = { dark: 'Dark', light: 'Light', system: 'System' };
  var BG = { dark: '#0e141b', light: '#f6f7f9' };
  var root = document.documentElement;

  function valid(mode) { return MODES.indexOf(mode) >= 0; }
  function load() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(mode) { try { localStorage.setItem(KEY, mode); } catch (e) {} }
  function systemDark() {
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  var mode = null;
  try { mode = new URLSearchParams(location.search).get('theme'); } catch (e) {}
  mode = mode && mode.toLowerCase();
  if (valid(mode)) save(mode); else mode = load();
  if (!valid(mode)) mode = 'dark';

  function themeColor(color) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      (document.head || root).appendChild(meta);
    }
    meta.content = color;
  }

  function apply() {
    if (mode === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', mode);
    var shown = mode === 'system' ? (systemDark() ? 'dark' : 'light') : mode;
    // Colours the page canvas before site.css arrives, and native controls and scrollbars after.
    root.style.colorScheme = shown;
    root.style.backgroundColor = BG[shown];
    themeColor(BG[shown]);
    var btn = document.getElementById('themeToggle');
    if (btn) {
      btn.textContent = 'Theme: ' + NAMES[mode];
      btn.setAttribute('aria-label', 'Theme: ' + NAMES[mode] + '. Change theme');
    }
  }

  apply();

  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onChange = function () { if (mode === 'system') apply(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  // Another tab changed the theme: follow it.
  window.addEventListener('storage', function (e) {
    if (e.key === KEY && valid(e.newValue)) { mode = e.newValue; apply(); }
  });

  function wire() {
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    apply();
    btn.addEventListener('click', function () {
      mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
      save(mode);
      apply();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();

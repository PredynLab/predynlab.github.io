'use strict';
(() => {
  const nav = document.getElementById('links');
  const toggle = document.getElementById('menu');
  const mobile = matchMedia('(max-width: 1100px)');
  const show = open => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  };
  document.documentElement.classList.add('has-js');
  toggle.addEventListener('click', () => show(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!event.target.closest('#menu')) show(false);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('#mast')) show(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      show(false);
      toggle.focus();
    }
  });
  mobile.addEventListener('change', () => show(false));
  window.addEventListener('pageshow', () => show(false));
})();

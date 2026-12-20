(() => {
  const paths = {
    home:'M2 11L12 3l10 8M5 10v10h5v-6h4v6h5V10',
    pad:'M8 6h8c3 0 4 2 5 6l1 5c.5 3-2 4-4 2l-3-3H9l-3 3c-2 2-4.5 1-4-2l1-5c1-4 2-6 5-6ZM6 11h4m-2-2v4m7-2h.1m2.8-2h.1',
    layers:'M12 3l10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
    team:'M15 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1ZM12 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM15 5a3.5 3.5 0 0 1 0 6.5M17 15c3 0 5 1 5 5h-3',
    heart:'M12 21S2 14 2 8.5C2 3 8 .5 12 6c4-5.5 10-3 10 2.5C22 14 12 21 12 21Z',
    bell:'M19 11a7 7 0 0 0-14 0c0 3-2 4-2 6h18c0-2-2-3-2-6ZM10 20a2 2 0 0 0 4 0M12 2v2',
    search:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 0 1 15 0Zm-2.2 5.3L21 21',
    sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm6 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm-6 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    menu:'M3 5h18M3 12h18M3 19h18',close:'M5 5l14 14m0-14L5 19',
    phones:'M3 14v-2a9 9 0 1 1 18 0v2M6 13h1.5v7H6a3 3 0 0 1-3-3v-1a3 3 0 0 1 3-3Zm12 0h-1.5v7H18a3 3 0 0 0 3-3v-1a3 3 0 0 0-3-3Z',
    download:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.4',
    language:'M11 21l4.8-12H18l4.8 12M13 17h8M3 5h13M9 2v3M5 8c1 4 3 6 6 7M13 5c-.6 5-4 10-11 13',
    grid:'M2.5 2.5H10V10H2.5ZM14 2.5h7.5V10H14ZM2.5 14H10v7.5H2.5ZM14 14h7.5v7.5H14Z',
    book:'M3 6a3 3 0 0 1 3-3h14v14H6a3 3 0 0 0-3 3ZM3 20c0 1 1 1.5 3 1.5h14m-12-14h7',
    down:'M6 9l6 6 6-6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',arrow:'M15 5l-7 7 7 7',
    clock:'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z',
    chat:'M21 12c0 5-4 8-9 8a10 10 0 0 1-5-1l-5 2 1.7-5A7.5 7.5 0 0 1 3 12c0-5 4-8 9-8s9 3 9 8ZM8 12h.2M12 12h.2M16 12h.2',
    check:'M4 12l5 5L20 6',external:'M9 5H4v15h15v-5M13 4h7v7M10 14 20 4',
    terminal:'M4 6l6 6-6 6m8 0h8', code:'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
    infinity:'M21 12c0-6-5-7-9 0s-9 6-9 0 5-7 9 0 9 6 9 0Z',plus:'M5 12h14M12 5v14',
    save:'M6 3h12v18l-6-4-6 4Z', pin:'M12 22c3-4 7-8 7-12a7 7 0 0 0-14 0c0 4 4 8 7 12Zm2.5-12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z'
  };
  const fills = {
    telegram:'<path fill="currentColor" d="M2.1 10.8 20.8 3c1.2-.5 1.9.4 1.6 1.8l-3 15.1c-.2 1.3-1.1 1.7-2.1 1l-5.5-4.2-2.6 2.5c-.3.3-.6.5-1 .5l.4-5.7L19 5.8c.5-.3.2-.5-.3-.2L6.2 13.3l-5-1.6c-1-.3-1-.6.9-.9Z"/>',
    discord:'<path fill="currentColor" fill-rule="evenodd" d="M5 5c1-1 3-1.5 5-1.8l.6 1.2h2.8l.6-1.2C16 3.5 18 4 19 5c2.6 3.7 4 8 4 12.5-2 1.6-4.2 2.6-6.4 3.1l-1.3-2.1 1.9-1.1-.5-.5c-3.1 1.3-6.3 1.3-9.4 0l-.5.5 1.9 1.1-1.3 2.1C5.2 20.1 3 19.1 1 17.5 1 13 2.4 8.7 5 5Zm5.3 7.5a2 2.4 0 1 1-4 0 2 2.4 0 0 1 4 0Zm7.4 0a2 2.4 0 1 1-4 0 2 2.4 0 0 1 4 0Z"/>',
    youtube:'<path fill="currentColor" fill-rule="evenodd" d="M2 6C3 4 7 4 12 4s9 0 10 2c1 2 1 10 0 12-1 2-5 2-10 2s-9 0-10-2C1 16 1 8 2 6Zm8 2v8l6-4Z"/>',
    boosty:'<path fill="currentColor" d="M8 1h6L9 14.5h4L9 23H6c-3-2-3.6-5.1-2.3-9.2ZM14.3 6c8-.4 9.6 5.8 5 11.2C17.3 19.7 14.6 22 11.1 23l7.2-12H12Z"/>',
    twitch:'<path d="M4 3h17v11l-5 5h-4l-3 3v-3H4V3Zm5 3v10h4l2-2h3V6H9Z" fill="currentColor" fill-rule="evenodd"/><path d="M12 8v4m4-4v4" stroke="currentColor" stroke-width="1.5"/>',
    steam:'<path d="M2 12l6 2 5-5a4.8 4.8 0 1 1 5 5l-5 4a3.7 3.7 0 0 1-7 1l-4-1" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="17.5" cy="8" r="2.6" fill="currentColor"/>',
    quote:'<path fill="currentColor" d="M2 20v-5Q2 5 10 4v3Q6 8 6 12h5v8Zm12 0v-5q0-10 8-11v3q-4 1-4 5h5v8Z"/>'
  };
  window.rtlcIcon = (name) => {
    if(name === 'monitor') return `<svg viewBox="0 0 48 44" class="monitor-logo" aria-hidden="true" fill="none" shape-rendering="geometricPrecision">
      <path d="M6 3h34l4 4v26l-4 3H6l-4-3V7Z" fill="#7952c5"/><path d="M5 3H40V33H5Z" fill="#debeff"/><path d="M9 7H37V29H9Z" fill="#0c0d29"/><path d="M12 10H34V26H12Z" fill="#100c29"/><path d="M18 35h10v4h6v3H12v-3h6Z" fill="#b790ff"/>
      <path d="M14 24V13h6v6h-6m4 0 4 5m2-11h8m-4 0v11" stroke="#f066fd" stroke-width="2.5" stroke-linecap="square"/><path d="M30 31h5" stroke="#722492" stroke-width="1.5"/></svg>`;
    return `<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">${fills[name] || `<path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" d="${paths[name] || paths.info}"/>`}</svg>`;
  };
  document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=window.rtlcIcon(n.dataset.icon));
})();

const tfIcons = {
  calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M8 3v4m8-4v4M3 10h18m-13 5 3 3 5-5',
  brand:'M5 2h19l-2 4H3z M2 9h16l-2 4H0z M7.8 15.5h5l-3.4 7h-5z',
  history:'M3 11a9 9 0 1 1 2.6 7.4M3 5v6h6m3-4v5l3.5 2',
  settings:'M9 4 10 2h4l1 2 2 .9 2.3-.3 2 3.4-1.5 2v4l1.5 2-2 3.4-2.3-.3-2 .9-1 2h-4l-1-2-2-.9-2.3.3-2-3.4 1.5-2v-4L2.7 8l2-3.4 2.3.3Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21c0-8 16-8 16 0',
  friends:'M13.5 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M3 20c0-7 14-7 14 0M17 5a3.5 3.5 0 0 1 0 6.5M19 15q3 1 3 5',
  clock:'M20.5 13.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0M12 9v5l3 1M9 2h6m-3 0v3M18 7l2-2',
  arrow:'M4 12h16m-7-7 7 7-7 7',
  diagonal:'M5 19 19 5M5 5h14v14',
  back:'M20 12H4m7-7-7 7 7 7',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3',
  keyboard:'M3.5 5h17Q23 5 23 7.5v9q0 2.5-2.5 2.5h-17Q1 19 1 16.5v-9Q1 5 3.5 5zM5 9h.2M8.5 9h.2M12 9h.2M15.5 9h.2M19 9h.2M5 12.2h.2m3.3 0h.2m3.3 0h.2m3.3 0h.2m3.3 0h.2M8 15.5h8',
  book:'M12 6q-4-3-10-1.5v14Q8 17 12 20q4-3 10-1.5v-14Q16 3 12 6v14',
  trend:'M2 18l7-7 4 4 9-10m-7 0h7v7',
  path:'M12 21v-5c0-6-7-4-7-10V3M2 6l3-3 3 3m4 10c0-6 7-4 7-10V3m-3 3 3-3 3 3',
  chat:'M21 11a9 8 0 0 1-12 7.6L3 21l1-6a9 8 0 1 1 17-4M8 10h8m-8 3h5',
  repeat:'M4 12V9a4 4 0 0 1 4-4h12l-3-3m3 3-3 3M20 12v3a4 4 0 0 1-4 4H4l3 3m-3-3 3-3',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q6 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  card:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M6 15l4-5 3 3 5-6M15 7h3v3',
  download:'M12 3v12m5-5-5 5-5-5M3 15v5h18v-5',
  cup:'M6 3h12v5c0 12-12 12-12 0zm0 2H2q0 7 5 7m11-7h4q0 7-5 7m-5 5v4m-5 0h10',
};
function tfIcon(name) {
  const paint = name==='brand' ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  return `<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" ${paint}><path d="${tfIcons[name]}"/></svg>`;
}
for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML=tfIcon(el.dataset.icon);

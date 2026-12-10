const paths = {
  cap: '<path d="m2 10 10-5 10 5-10 5-10-5Z"/><path d="M6 12v5c4 3 8 3 12 0v-5m4-2v5"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm9 9-9 5-9-5m18 4-9 5-9-5"/>',
  clipboard: '<rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="2.5" width="6" height="5" rx="1"/><path d="M9 12h6m-6 4h6"/>',
  book: '<path d="M12 6v15m0-15a5 5 0 0 0-4-2H3v14h5a5 5 0 0 1 4 2 5 5 0 0 1 4-2h5V4h-5a5 5 0 0 0-4 2Z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  external: '<path d="M7 17 17 7M8 7h9v9"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  file: '<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Zm0 0v7h7M8 14h8m-8 3h6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  circle: '<circle cx="12" cy="12" r="8.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  classification: '<path d="M4 4v16h16M8 16l9-9"/><circle cx="8" cy="9" r="1"/><circle cx="17" cy="15" r="1"/><circle cx="14.5" cy="17" r="1"/><circle cx="10.5" cy="6.5" r="1"/>',
  clusters: '<circle cx="6" cy="6" r="2"/><circle cx="10" cy="10" r="1.5"/><circle cx="5" cy="12" r="1.5"/><circle cx="17" cy="9" r="1.5"/><circle cx="18" cy="16" r="2.5"/><circle cx="11" cy="18" r="1.5"/>',
  trend: '<path d="M3 4v16h18M6 14l4-5 4 3 6-7m-4 0h4v4"/>',
  plane: '<path d="M20.9 3.1c.7.7.7 1.9 0 2.6l-5.2 5.2 2.6 7.6-1.6 1.6-4.3-5.7-3.2 3.2.1 2.2-1.4 1.4-1.8-3.5-3.5-1.8L4 14.5l2.2.1 3.2-3.2-5.7-4.3 1.6-1.6 7.6 2.6 5.2-5.2c.7-.7 1.9-.7 2.8.2Z"/>',
  shield: '<path d="M12 22s7-3.4 7-9.5V6l-7-3-7 3v6.5C5 18.6 12 22 12 22Z"/><path d="m9 12 2 2 4-4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  flask: '<path d="M9 3h6m-5 0v6l-5 8a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8V3M8 15h8"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
};

export function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? paths.book}</svg>`;
}

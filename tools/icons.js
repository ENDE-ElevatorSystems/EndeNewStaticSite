// The line icons from the redesign (src/components/landing/LandingIcons.tsx),
// as markup instead of JSX. Same 24x24 grid, same 1.75 stroke.
const paths = {
  wrench: '<path d="M14.5 6.5a4 4 0 0 0 5.2 5.2l-8.9 8.9a2.1 2.1 0 0 1-3-3l8.9-8.9a4 4 0 0 1-2.2-2.2Zm0 0L17 4l3 3-2.5 2.5" />',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3Z" /><path d="m8.8 12.2 2.3 2.3 4.3-4.6" />',
  dashboard: '<rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4M7 13l3-3 2.5 2.5L17 8" />',
  chat: '<path d="M20 12.5a7.5 7.5 0 0 1-11 6.6L4 20l1-4.3A7.5 7.5 0 1 1 20 12.5Z" /><path d="M9 11h6M9 14.5h4" />',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 11.5h6M9 15h3" />',
  ballot: '<rect x="4" y="9" width="16" height="11" rx="2" /><path d="M8 9V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V9" /><path d="m9.5 6.8 1.6 1.4 3.4-3" /><path d="M8 14h8" />',
  building: '<path d="M5 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16" /><path d="M16 9h2a2 2 0 0 1 2 2v10M3 21h18" /><path d="M8.5 7h1M11.5 7h1M8.5 10.5h1M11.5 10.5h1M8.5 14h1M11.5 14h1" /><path d="M9.5 21v-3h2v3" />',
  user: '<circle cx="12" cy="8" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />',
  home: '<path d="m3.5 11 8.5-7 8.5 7" /><path d="M5.5 9.5V20h13V9.5" /><path d="M10 20v-5h4v5" />',
  phone: '<path d="M6.6 3.5h2.6l1.4 4-2 1.3a12 12 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" />',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" />',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.4" />',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" />',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6" />',
  check: '<path d="m5 12.5 4.2 4.2L19 7" />',
  chart: '<path d="M4 20h16" /><path d="M7 16v-4M12 16V7M17 16v-7" />',
  users: '<circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.3a6.5 6.5 0 0 1 3.5 5.7" />',
  external: '<path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5" /><path d="M5 19.5h14" />',
  elevator: '<rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 3v18M7 10l1.5-2L10 10M14 8l1.5 2L17 8" />',
  droplet: '<path d="M12 3.5s-5.5 6.2-5.5 10.2a5.5 5.5 0 0 0 11 0C17.5 9.7 12 3.5 12 3.5Z" />',
  bulb: '<path d="M9 17.5h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2v1.5h5V16c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3Z" />',
  sparkle: '<path d="M12 3.5 13.6 9 19 10.5 13.6 12 12 17.5 10.4 12 5 10.5 10.4 9Z" /><path d="M18.5 16v4M16.5 18h4" />',
  camera: '<rect x="3" y="6" width="13" height="8" rx="2" /><path d="m16 9 5-2.5v7L16 11M7 14v3.5H3.5" />',
  bolt: '<path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12L13 3Z" />',
  pipe: '<path d="M3 9h8a4 4 0 0 1 4 4v8M3 5v8M11 21h8" />',
  tree: '<path d="M12 21v-6M12 3 6.5 10H9l-3 4.5h12L15 10h2.5Z" />',
  leaf: '<path d="M5 19c0-8 5.5-13 14-14 0 8.5-5 14-13 14M5 19l8-8" />',
  barrier: '<path d="M5 21V8M3 21h4" /><rect x="3.5" y="6" width="3" height="4" rx="1" /><path d="M6.5 8H21v2.5H6.5" />',
  door: '<path d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21M3.5 21h17" /><path d="M14.5 12.5h.01" />',
  key: '<circle cx="8" cy="15" r="4" /><path d="m10.8 12.2 8.2-8.2M16 7l2.5 2.5M14 9l2 2" />',
  send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z" />',
  search: '<circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.4-4.4" />',
  presentation: '<rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M12 16v4M8 20h8M7 12l3-3 2.5 2.5L17 7" />',
  seal: '<circle cx="12" cy="9" r="6" /><path d="m9.5 9 1.7 1.7L14.5 7.5M8.5 14 7 21l5-2.5 5 2.5-1.5-7" />',
  hash: '<path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16" />',
  star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z" />',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />',
  qr: '<rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><path d="M14 14h2v2h-2zM18 18h2v2h-2zM18 14v2M14 18v2" />',
  wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3" /><rect x="4" y="8" width="16" height="11" rx="2.5" /><path d="M16 13.5h1.5" />',
  // Only the static site uses these two, for the theme switch.
  sun: '<circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />',
}

/** An inline icon, like the redesign's <Icon name size />. */
const icon = (name, size = 24, extraClass = '') => {
  const inner = paths[name]
  if (!inner) throw new Error(`unknown icon: ${name}`)
  const cls = extraClass ? ` class="${extraClass}"` : ''
  return (
    `<svg${cls} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" ` +
    `stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`
  )
}

module.exports = { icon, iconNames: Object.keys(paths) }

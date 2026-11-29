// The line icons from the redesign (src/components/landing/LandingIcons.tsx),
// as markup instead of JSX. Same 24x24 grid, same 1.75 stroke.
const paths = {
  wrench: '<path d="M14.5 6.5a4 4 0 0 0 5.2 5.2l-8.9 8.9a2.1 2.1 0 0 1-3-3l8.9-8.9a4 4 0 0 1-2.2-2.2Zm0 0L17 4l3 3-2.5 2.5" />',
  shield:
    '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3Z" /><path d="m8.8 12.2 2.3 2.3 4.3-4.6" />',
  dashboard:
    '<rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4M7 13l3-3 2.5 2.5L17 8" />',
  chat: '<path d="M20 12.5a7.5 7.5 0 0 1-11 6.6L4 20l1-4.3A7.5 7.5 0 1 1 20 12.5Z" /><path d="M9 11h6M9 14.5h4" />',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 11.5h6M9 15h3" />',
  ballot:
    '<rect x="4" y="9" width="16" height="11" rx="2" /><path d="M8 9V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V9" /><path d="m9.5 6.8 1.6 1.4 3.4-3" /><path d="M8 14h8" />',
  building:
    '<path d="M5 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16" /><path d="M16 9h2a2 2 0 0 1 2 2v10M3 21h18" /><path d="M8.5 7h1M11.5 7h1M8.5 10.5h1M11.5 10.5h1M8.5 14h1M11.5 14h1" /><path d="M9.5 21v-3h2v3" />',
  user: '<circle cx="12" cy="8" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />',
  home: '<path d="m3.5 11 8.5-7 8.5 7" /><path d="M5.5 9.5V20h13V9.5" /><path d="M10 20v-5h4v5" />',
  phone:
    '<path d="M6.6 3.5h2.6l1.4 4-2 1.3a12 12 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" />',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" />',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.4" />',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" />',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6" />',
  check: '<path d="m5 12.5 4.2 4.2L19 7" />',
  chart: '<path d="M4 20h16" /><path d="M7 16v-4M12 16V7M17 16v-7" />',
  users:
    '<circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.3a6.5 6.5 0 0 1 3.5 5.7" />',
  external: '<path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />',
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

/** Original 24px grid, 1.65px stroke, rounded corners. Every path is authored here. */
const PATHS=Object.freeze({
  play:'<path d="M8 5.5 18 12 8 18.5Z"/>',
  pause:'<path d="M9 6v12M15 6v12"/>',
  camera:'<rect x="3.5" y="7" width="17" height="12" rx="2"/><path d="m8 7 2-3h4l2 3"/><circle cx="12" cy="13" r="3"/>',
  eye:'<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  location:'<path d="M18.5 10a6.5 6.5 0 1 0-13 0C5.5 14 12 21 12 21s6.5-7 6.5-11Z"/><circle cx="12" cy="10" r="2"/>',
  inventory:'<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M8 5.5V3.5h8v2M4 10h16M10 10v3h4v-3"/>',
  move:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  sound:'<path d="M4 9h4l5-4v14l-5-4H4ZM17 9a4 4 0 0 1 0 6M20 6a8 8 0 0 1 0 12"/>',
  moon:'<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z"/>',
  settings:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/>',
  waypoint:'<path d="m12 3 8 9-8 9-8-9Z"/><circle cx="12" cy="12" r="2.1"/>',
  spark:'<path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2Z"/>'
});
export const ICON_NAMES=Object.freeze(Object.keys(PATHS));
export function iconSvg(name,{color='currentColor',size=24}={}){
  if(!Object.hasOwn(PATHS,name))throw Error('Unknown icon: '+name);
  if(color!=='currentColor'&&!/^#[0-9a-f]{6}$/i.test(color))throw Error('Use a hex color or currentColor');
  if(!Number.isInteger(size)||size<12||size>512)throw Error('Size must be an integer 12–512');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;
}

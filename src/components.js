import { escapeHTML as e } from './model.js';
const paths = {
  arrow:'M5 12h14m-6-6 6 6-6 6', back:'M19 12H5m6-6-6 6 6 6', check:'m5 12 4 4L19 6',
  home:'m3 10 9-7 9 7v10H3Zm6 10v-7h6v7', shield:'m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Zm-4 9 3 3 5-5',
  grow:'M4 18 10 12l4 3 6-10m-7 0h7v7', target:'M21 12a9 9 0 1 1-9-9m0 4a5 5 0 1 0 5 5m-5 0 9-9m-5 0h5v5',
  wallet:'M20 8V5H4v15h16V8H4m12 4h5v4h-5Z', activity:'M3 12h4l3-8 4 16 3-8h4',
  user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 8 0 0 1 16 0v2',
  settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
  bell:'M5 17h14l-2-4V9a5 5 0 0 0-10 0v4Zm5 3h4', close:'m6 6 12 12M6 18 18 6',
  globe:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18',
  lock:'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5Zm7 5v2', plus:'M12 5v14M5 12h14', help:'M9 8a3 3 0 1 1 4 3c-1 1-1 2-1 3m0 3v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0'
  ,search:'m20 20-4.2-4.2M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0',bookmark:'M6 4h12v17l-6-4-6 4z',bank:'M3 9h18M5 9v9m4-9v9m6-9v9m4-9v9M3 21h18M12 3 2 8h20z',layers:'m12 3 9 5-9 5-9-5 9-5zm-9 9 9 5 9-5m-18 5 9 5 9-5',coins:'M12 3v18m7-14H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H5'
};
export const icon = (name, cls='') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.home}"/></svg>`;
export const brand = () => `<a class="brand" href="#welcome" aria-label="Ovela welcome">ovela</a>`;
export const illustrations = { track:'/public/assets/track.png', protect:'/public/assets/protect.png', grow:'/public/assets/grow.png' };
export const button = (text, action, kind='primary', symbol='arrow') => `<button type="button" class="button ${kind}" data-action="${action}">${text}${symbol ? icon(symbol) : ''}</button>`;
export const badge = () => ''; 
export const avatar = (name, tone, size='') => `<span class="avatar ${e(tone)} ${size}" aria-hidden="true">${e((Array.from(name.trim())[0] || 'O').toLocaleUpperCase())}</span>`;
export const field = (id, label, value, hint, error='') => `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" value="${e(value)}" maxlength="40" autocomplete="nickname" placeholder="e.g. Alex" aria-describedby="${id}-hint ${id}-error" ${error ? 'aria-invalid="true"' : ''}><p id="${id}-hint" class="field-hint">${hint}</p><p id="${id}-error" class="field-error" aria-live="polite">${error}</p></div>`;

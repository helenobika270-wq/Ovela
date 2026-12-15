export const STORAGE_KEY = 'ovela.preview.v1';
export const modules = [
  { id:'home', label:'Home', icon:'home', title:'Your wealth, in perspective.', description:'A single view of your holdings, performance, and the bigger picture.' },
  { id:'protect', label:'Protect', icon:'shield', title:'Clarity is your first protection.', description:'Stablecoin peg monitoring, portfolio concentration, and risk alerts will live here.' },
  { id:'grow', label:'Grow', icon:'grow', title:'Make room for what’s next.', description:'Discover investments, compare tokenized treasuries and money market funds, and explore potential returns.' },
  { id:'goals', label:'Goals', icon:'target', title:'Give your wealth a purpose.', description:'Create goals, assign existing holdings for tracking, and understand progress and potential risks.' }
];
export const priorities = [
  { id:'clarity', icon:'home', label:'See the full picture', detail:'Understand my holdings and total wealth.' },
  { id:'protection', icon:'shield', label:'Stay ahead of risk', detail:'Keep an eye on exposure and concentration.' },
  { id:'growth', icon:'grow', label:'Explore ways to grow', detail:'Compare opportunities with more context.' },
  { id:'purpose', icon:'target', label:'Work toward a goal', detail:'Put my financial plans into perspective.' }
];
export const currencies = ['USD', 'EUR', 'GBP', 'NGN'];
export const tones = ['indigo', 'lavender', 'ink'];
export function initialState() { return { version:1, step:0, name:'', priority:'clarity', currency:'USD', tone:'indigo', completed:false }; }
export function normalizeState(value) {
  const base = initialState();
  if (!value || value.version !== 1) return base;
  const name = typeof value.name === 'string' ? value.name.trim().slice(0,40) : '';
  return { ...base, name,
    step: name ? Math.max(0, Math.min(3, Number.isInteger(value.step) ? value.step : 0)) : 0,
    priority: priorities.some(p => p.id === value.priority) ? value.priority : base.priority,
    currency: currencies.includes(value.currency) ? value.currency : base.currency,
    tone: tones.includes(value.tone) ? value.tone : ({fern:'indigo',iris:'lavender',clay:'ink'}[value.tone] || base.tone),
    completed: Boolean(value.completed)
  };
}
export function validateName(name) {
  if (!name.trim()) return 'Enter a name or nickname to continue.';
  if (name.trim().length > 40) return 'Use 40 characters or fewer.';
  if (/[\u0000-\u001f\u007f]/.test(name)) return 'Remove special control characters from your name.';
  return '';
}
export function loadState(storage) {
  try { return { state:normalizeState(JSON.parse(storage.getItem(STORAGE_KEY))), available:true }; }
  catch { return { state:initialState(), available:false }; }
}
export function saveState(storage, state) {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(normalizeState(state))); return true; }
  catch { return false; }
}
export function escapeHTML(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

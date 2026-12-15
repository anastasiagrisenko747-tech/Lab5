import { STORAGE_KEY, defaults } from './state.js';

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: { ...defaults }, warning: '' };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { state: { ...defaults }, warning: 'Сохранённый черновик повреждён. Загружены демонстрационные настройки.' };
    }
    const state = { ...defaults, ...parsed };
    ['name', 'slogan', 'description', 'audience', 'mission', 'character', 'sample'].forEach(key => {
      if (typeof state[key] !== 'string') state[key] = defaults[key];
      state[key] = state[key].slice(0, key === 'name' ? 50 : key === 'slogan' ? 90 : key === 'sample' ? 100 : key === 'description' ? 500 : 300);
    });
    if (!['coast', 'stone', 'sun'].includes(state.palette)) state.palette = defaults.palette;
    if (!['manrope', 'playfair', 'dm'].includes(state.font)) state.font = defaults.font;
    if (!['editorial', 'dynamic'].includes(state.layout)) state.layout = defaults.layout;
    const size = Number(state.fontSize);
    state.fontSize = Number.isFinite(size) ? Math.min(72, Math.max(30, Math.round(size / 2) * 2)) : defaults.fontSize;
    return { state, warning: '' };
  } catch (error) {
    return { state: { ...defaults }, warning: 'Хранилище недоступно или черновик повреждён. Можно продолжить работу, но изменения могут не сохраниться.' };
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true, message: '✓ Изменения сохранены в этом браузере.' };
  } catch (error) {
    return { ok: false, message: 'Автосохранение недоступно. Продолжай работу: настройки останутся на странице до её закрытия.' };
  }
}

export function clearSavedState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return { ok: true };
  } catch (error) {
    return { ok: false };
  }
}

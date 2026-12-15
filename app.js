import { defaults, palettes, fonts } from './state.js';
import { loadState, saveState, clearSavedState } from './storage.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const loaded = loadState();
let state = loaded.state;
let storageWarning = loaded.warning;

const controls = {
  name: $('#brandName'), slogan: $('#brandSlogan'), description: $('#brandDescription'),
  audience: $('#brandAudience'), mission: $('#brandMission'), character: $('#brandCharacter'),
  font: $('#fontChoice'), fontSize: $('#fontSize'), sample: $('#sampleText')
};
const textFields = ['name', 'slogan', 'description', 'audience', 'mission', 'character'];
const clean = key => String(state[key] ?? '').trim() || defaults[key];

function updateBoundText() {
  textFields.forEach(key => {
    $$(`[data-bind="${key}"]`).forEach(node => { node.textContent = clean(key); });
  });
}

function updateVisualSystem() {
  const palette = palettes[state.palette] || palettes.coast;
  const font = fonts[state.font] || fonts.manrope;
  const root = document.documentElement;
  root.style.setProperty('--paper', palette.paper);
  root.style.setProperty('--ink', palette.ink);
  root.style.setProperty('--blue', palette.blue);
  root.style.setProperty('--gold', palette.gold);
  root.style.setProperty('--rust', palette.rust);
  root.style.setProperty('--font', font.family);
  root.style.setProperty('--display', font.family);
  root.style.setProperty('--type-scale', String((Number(state.fontSize) || defaults.fontSize) / defaults.fontSize));

  $('#typeSpecimen').textContent = state.sample || defaults.sample;
  $('#typeSpecimen').style.fontFamily = font.family;
  $('#typeSpecimen').style.fontSize = `${Number(state.fontSize) || defaults.fontSize}px`;
  $('#fontSizeValue').textContent = `${state.fontSize} px`;
  $('#summaryPalette').textContent = palette.name;
  $('#summaryFont').textContent = font.name;
  $('#summaryLayout').textContent = state.layout === 'dynamic' ? 'Динамичная' : 'Редакционная';
  $('#summaryFontSize').textContent = `${state.fontSize} px`;
  const colorList = $('#summaryColors');
  colorList.replaceChildren();
  [['Фон', palette.paper], ['Текст', palette.ink], ['Синий', palette.blue], ['Янтарный', palette.gold], ['Терракотовый', palette.rust]].forEach(([label, hex]) => {
    const item = document.createElement('span');
    const swatch = document.createElement('i');
    const code = document.createElement('small');
    swatch.style.backgroundColor = hex;
    swatch.setAttribute('aria-hidden', 'true');
    code.textContent = `${label} ${hex}`;
    item.append(swatch, code);
    colorList.append(item);
  });
  ['poster', 'social'].forEach(prefix => {
    $(`#${prefix}Palette`).textContent = palette.name;
    $(`#${prefix}Font`).textContent = font.name;
  });

  $$('.palette-choice').forEach(button => {
    const active = button.dataset.palette === state.palette;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  $$('.layout-button').forEach(button => {
    const active = button.dataset.layout === state.layout;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  $('#mockups').classList.toggle('dynamic', state.layout === 'dynamic');
}

function render() {
  updateBoundText();
  updateVisualSystem();
  const result = saveState(state);
  $('#saveStatus').textContent = storageWarning || result.message;
}

function syncControls() {
  Object.entries(controls).forEach(([key, element]) => {
    if (element) element.value = state[key];
  });
}

function validateRequiredField(element) {
  if (!element.value.trim()) {
    element.setCustomValidity('Заполни это обязательное поле.');
  } else {
    element.setCustomValidity('');
  }
}

['name', 'slogan'].forEach(key => {
  const element = controls[key];
  element.addEventListener('invalid', () => validateRequiredField(element));
  element.addEventListener('input', () => {
    element.setCustomValidity('');
    state[key] = element.value;
    render();
  });
});

['description', 'audience', 'mission', 'character'].forEach(key => {
  controls[key].addEventListener('input', event => {
    state[key] = event.target.value;
    render();
  });
});

controls.font.addEventListener('change', event => { state.font = event.target.value; render(); });
controls.fontSize.addEventListener('input', event => { state.fontSize = Number(event.target.value); render(); });
controls.sample.addEventListener('input', event => { state.sample = event.target.value; render(); });

$('#brandForm').addEventListener('submit', event => {
  event.preventDefault();
  const required = [controls.name, controls.slogan];
  required.forEach(validateRequiredField);
  if (!event.currentTarget.reportValidity()) return;
  $('#actionMessage').textContent = 'Бриф обновлён. Изменения применены к макетам и итоговой сводке.';
});

$('#system').addEventListener('click', event => {
  const button = event.target.closest('[data-palette]');
  if (button) { state.palette = button.dataset.palette; render(); }
});
$('#carriers').addEventListener('click', event => {
  const button = event.target.closest('[data-layout]');
  if (button) { state.layout = button.dataset.layout; render(); }
});

const printBrandbook = () => window.print();
$('#printTop').addEventListener('click', printBrandbook);
$('#printButton').addEventListener('click', printBrandbook);

$('#resetButton').addEventListener('click', () => {
  state = { ...defaults };
  storageWarning = '';
  const cleared = clearSavedState();
  if (!cleared.ok) storageWarning = 'Не удалось очистить хранилище. Демонстрационные настройки восстановлены только на странице.';
  syncControls();
  render();
  $('#actionMessage').textContent = 'Настройки восстановлены.';
});

$('#copyButton').addEventListener('click', async () => {
  const summary = `${clean('name')}\n${clean('slogan')}\n\nОписание: ${clean('description')}\n\nЦелевая аудитория: ${clean('audience')}\n\nЦель бренда: ${clean('mission')}\n\nХарактер: ${clean('character')}`;
  try {
    await navigator.clipboard.writeText(summary);
    $('#actionMessage').textContent = 'Описание скопировано в буфер обмена.';
  } catch (error) {
    const area = document.createElement('textarea');
    area.value = summary;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    $('#actionMessage').textContent = copied
      ? 'Описание скопировано в буфер обмена.'
      : 'Не удалось скопировать. Выдели текст в итоговой сводке вручную.';
  }
});

syncControls();
render();

export const STORAGE_KEY = 'kaliningrad-tourism-brandbook-v3';

export const defaults = Object.freeze({
  name: 'КАЛИНИНГРАД',
  slogan: 'Ближе, чем кажется.',
  description: 'Калининград — город неожиданных маршрутов, балтийского настроения и историй, которые хочется открывать.',
  audience: 'Любознательные путешественники, пары, семьи и самостоятельные туристы, интересующиеся культурой, архитектурой, гастрономией и природой.',
  mission: 'Создать современный узнаваемый образ Калининграда и повысить интерес к городу как к направлению для разнообразного отдыха.',
  character: 'Открытый · свободный · самобытный',
  palette: 'coast',
  font: 'manrope',
  fontSize: 52,
  sample: 'ОТКРОЙ СВОЙ ГОРОД',
  layout: 'editorial'
});

export const palettes = Object.freeze({
  coast: { name: 'Балтийский минимализм', paper: '#F4F2EC', ink: '#172B3A', blue: '#315F78', gold: '#D5A36A', rust: '#A94E35' },
  stone: { name: 'Городской камень', paper: '#EAE7E0', ink: '#292D31', blue: '#59696D', gold: '#B7A58B', rust: '#94503F' },
  sun: { name: 'Янтарный свет', paper: '#F6F0E4', ink: '#27313A', blue: '#536D66', gold: '#D28B36', rust: '#9B4A34' }
});

export const fonts = Object.freeze({
  manrope: { name: 'Manrope', family: "'Manrope', sans-serif" },
  playfair: { name: 'Playfair Display', family: "'Playfair Display', serif" },
  dm: { name: 'DM Sans', family: "'DM Sans', sans-serif" }
});

import { Tela } from './olhos.js';

new Tela(document.getElementById('rosto'), {
  humor: 'confuso',
  medidas: l => l < 560 ? { colunas: 96, linhas: 54, escala: 2.2 } : { colunas: 176, linhas: 54, escala: 3 },
});

// Gera o ícone e a imagem de compartilhamento com as mesmas formas dos olhos do site.
// Uso: node ferramentas/gerar-imagens.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { formasDe, desenharOlhos } from '../public/js/olhos.js';

const CEU = [125, 211, 252], VIDRO = [0, 0, 0];
const destino = nome => new URL(`../public/${nome}`, import.meta.url);

function crc(dados) {
  let c = ~0;
  for (const b of dados) { c ^= b; for (let i = 0; i < 8; i++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); }
  return ~c >>> 0;
}
function bloco(tipo, dados) {
  const miolo = Buffer.concat([Buffer.from(tipo), dados]), b = Buffer.alloc(miolo.length + 8);
  b.writeUInt32BE(dados.length, 0);
  miolo.copy(b, 4);
  b.writeUInt32BE(crc(miolo), miolo.length + 4);
  return b;
}
class Imagem {
  constructor(l, a, fundo) { this.l = l; this.a = a; this.dados = Buffer.alloc((l * 3 + 1) * a); this.caixa(0, 0, l, a, fundo); }
  caixa(x, y, l, a, cor) {
    for (let j = Math.max(0, y); j < Math.min(this.a, y + a); j++) for (let i = Math.max(0, x); i < Math.min(this.l, x + l); i++)
      this.dados.set(cor, j * (this.l * 3 + 1) + 1 + i * 3);
  }
  salvar(nome) {
    const cab = Buffer.alloc(13);
    cab.writeUInt32BE(this.l, 0); cab.writeUInt32BE(this.a, 4); cab.set([8, 2, 0, 0, 0], 8);
    writeFileSync(destino(nome), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', cab), bloco('IDAT', deflateSync(this.dados, { level: 9 })), bloco('IEND', Buffer.alloc(0))]));
  }
}

// Compartilhamento: a tela preta do Ezio num ambiente azul, com a mesma grade do site.
const c = new Imagem(1200, 630, CEU), celula = 7, medidas = { colunas: 156, linhas: 76, escala: 3 };
const x0 = (1200 - medidas.colunas * celula) / 2, y0 = (630 - medidas.linhas * celula) / 2;
c.caixa(x0, y0, medidas.colunas * celula, medidas.linhas * celula, VIDRO);
desenharOlhos(formasDe('normal'), [0, 0], medidas, (x, y) => c.caixa(x0 + x * celula, y0 + y * celula, celula - 1, celula - 1, CEU));
c.salvar('compartilhar.png');

// Ícone: num espaço tão pequeno, os olhos ficam maiores e mais juntos que no rosto inteiro (grade de 16 x 16).
const OLHOS = [[2, 5, 5, 6], [9, 5, 5, 6]];
for (const lado of [48, 180]) {
  const i = new Imagem(lado, lado, VIDRO), e = lado / 16, p = v => Math.round(v * e);
  for (const [x, y, l, a] of OLHOS) i.caixa(p(x), p(y), p(x + l) - p(x), p(y + a) - p(y), CEU);
  i.salvar(`icone-${lado}.png`);
}
writeFileSync(destino('icone.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect width="16" height="16" rx="3"/><g fill="#7dd3fc">${OLHOS.map(([x, y, l, a]) => `<rect x="${x}" y="${y}" width="${l}" height="${a}"/>`).join('')}</g></svg>\n`);

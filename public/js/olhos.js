// Os olhos do Ezio, com as formas de Ezio-Brain/src/Ezio.Ilha/Visual/Olhos.xaml.cs,
// num quadro lógico de 40 x 16. Este arquivo também é usado por ferramentas/gerar-imagens.mjs.

const PADRAO = { l: 12, a: 9, i: 0, s: 0, y: 0 }; // largura, altura, inclinação, sorriso, deslocamento vertical
const ALTURA_MINIMA = 2;
const CENTROS = [9, 31];
const CORES = { azul: [125, 211, 252], claro: [165, 243, 252], triste: [96, 156, 196], bravo: [252, 138, 138] };

export const HUMORES = {
  normal: { nome: 'Normal' },
  ouvindo: { nome: 'Ouvindo' },
  pensando: { nome: 'Pensando' },
  feliz: { nome: 'Feliz', cor: 'claro' },
  animado: { nome: 'Animado', cor: 'claro' },
  surpreso: { nome: 'Surpreso', cor: 'claro' },
  confuso: { nome: 'Confuso' },
  triste: { nome: 'Triste', cor: 'triste' },
  bravo: { nome: 'Bravo', cor: 'bravo' },
  dormindo: { nome: 'Dormindo' },
};

const par = f => [{ ...PADRAO, ...f }, { ...PADRAO, ...f }];

/** A forma de cada olho numa expressão. `m` é 0 quando a pessoa prefere menos movimento. */
export function formasDe(humor, t = 0, m = 0) {
  switch (humor) {
    case 'dormindo': return par({ a: ALTURA_MINIMA, y: 1 });
    case 'ouvindo': {
      const voz = m * Math.max(0, Math.sin(t * 9) * Math.sin(t * 2.3)); // volume de uma voz imaginária
      return par({ l: 14 + 2 * voz, a: 11 + 4 * voz });
    }
    case 'bravo': return par({ i: .35 });
    case 'feliz': return par({ a: 10, s: 1, y: -m * .8 * Math.abs(Math.sin(t * 3)) });
    case 'animado': return par({ l: 13, a: 11, s: 1, y: -m * 1.6 * Math.abs(Math.sin(t * 5.5)) });
    case 'surpreso': return par({ a: 13, y: -.5 });
    case 'triste': return par({ a: 7, i: -.45, y: 1 });
    case 'confuso': return [{ ...PADRAO }, { ...PADRAO, a: 5, i: -.2, y: -2 }];
    default: return par({});
  }
}

/** Chama ponto(x, y) para cada pixel aceso dos dois olhos numa grade de colunas x linhas. */
export function desenharOlhos([esquerdo, direito], olhar, { colunas, linhas, escala }, ponto) {
  const ox = (colunas - 40 * escala) / 2, oy = (linhas - 16 * escala) / 2;
  [esquerdo, direito].forEach((f, n) => {
    const X = CENTROS[n] + olhar[0], Y = 8 + f.y + olhar[1];
    const x0 = X - f.l / 2, x1 = X + f.l / 2, y0 = Y - f.a / 2, y1 = Y + f.a / 2;
    // O topo desce do lado de dentro (bravo) ou de fora (triste), espelhado entre os olhos.
    const queda = f.a * Math.abs(f.i), desceADireita = (f.i > 0) === (n === 0);
    for (let py = Math.floor(oy + y0 * escala); py <= oy + y1 * escala; py++) {
      for (let px = Math.floor(ox + x0 * escala); px <= ox + x1 * escala; px++) {
        const x = (px + .5 - ox) / escala, y = (py + .5 - oy) / escala;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const p = (x - x0) / f.l;
        if (y < y0 + queda * (desceADireita ? p : 1 - p)) continue;
        // Olho feliz: um arco tira o meio da base e sobra o "^".
        if (f.s > .05 && ((x - X) / (f.l * .42)) ** 2 + ((y - (y1 + f.a * .1)) / (f.a * .72 * f.s)) ** 2 < 1) continue;
        ponto(px, py);
      }
    }
  });
}

const DIGITOS = {
  0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111',
  3: '11111000100010000010000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110',
  6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110',
  9: '01110100011000101111000010001001100', ':': '00000001000010000000001000010000000',
};

const limitar = (v, min, max) => Math.max(min, Math.min(max, v));

const calmo = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: true };
const telas = new Set();
let quadroPedido = 0, antes = 0;

// Só há animação com alguma tela à vista e sem pedido de menos movimento. Fora disso, nenhum quadro é gasto.
function acordar() {
  if (quadroPedido || calmo.matches || ![...telas].some(t => t.visivel)) return;
  antes = performance.now();
  quadroPedido = requestAnimationFrame(ciclo);
}
function ciclo(agora) {
  quadroPedido = 0;
  const dt = limitar((agora - antes) / 1000, 0, .1);
  antes = agora;
  if (calmo.matches) return telas.forEach(t => t.quadro(0));
  let alguma = false;
  for (const t of telas) if (t.visivel) { t.quadro(dt); alguma = true; }
  if (alguma) quadroPedido = requestAnimationFrame(ciclo);
}

export class Tela {
  #humor = 'normal';
  #modo = 'rosto';

  /** medidas(largura) devolve { colunas, linhas, escala } para a largura disponível, em pixels CSS. */
  constructor(canvas, { medidas, grade = true, humor = 'normal' }) {
    Object.assign(this, {
      canvas, grade, g: canvas.getContext('2d'), visivel: false, falando: false, faixa: 0,
      t: 0, olhar: [0, 0], alvo: null, cor: [...CORES.azul],
      piscada: { proxima: 3, inicio: -10, dupla: false }, olhada: { proxima: 5, fim: 0, para: [0, 0] },
    });
    this.#humor = humor;
    [this.e, this.d] = formasDe(humor);
    const pai = canvas.parentElement;
    const medir = () => {
      const c = getComputedStyle(pai), largura = pai.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
      Object.assign(this, medidas(largura));
      // Cada pixel do desenho ocupa um número inteiro de pixels da tela: senão a grade fica irregular.
      this.celula = Math.max(1, Math.floor(largura * devicePixelRatio / this.colunas));
      this.folga = this.grade && this.celula > 2 ? Math.max(1, Math.round(this.celula / 6)) : 0;
      canvas.width = this.colunas * this.celula;
      canvas.height = this.linhas * this.celula;
      canvas.style.width = canvas.width / devicePixelRatio + 'px';
      this.quadro(0);
    };
    medir();
    new ResizeObserver(medir).observe(pai);
    new IntersectionObserver(([x]) => { this.visivel = x.isIntersecting; acordar(); }).observe(canvas);
    telas.add(this);
  }

  get humor() { return this.#humor; }
  set humor(novo) {
    const anterior = this.#humor;
    this.#humor = novo;
    // Algumas expressões entram com um "susto": o olho cresce além da conta e assenta.
    if (!calmo.matches && (['surpreso', 'feliz', 'animado'].includes(novo) || (anterior === 'dormindo' && novo !== 'ouvindo')))
      for (const f of [this.e, this.d]) f.a = f.a * 1.4 + 2;
    this.atualizar();
  }

  get modo() { return this.#modo; }
  set modo(novo) { this.#modo = novo; this.atualizar(); }

  /** Com menos movimento não há ciclo: cada mudança desenha um quadro parado. */
  atualizar() { if (calmo.matches) this.quadro(0); else acordar(); }

  quadro(dt) {
    this.t += dt;
    const parado = calmo.matches, k = parado ? 1 : 1 - Math.exp(-dt * 16), kOlhar = parado ? 1 : 1 - Math.exp(-dt * 9);
    const alvos = formasDe(this.#humor, this.t, parado ? 0 : 1);
    [this.e, this.d].forEach((f, n) => { for (const c in PADRAO) f[c] += (alvos[n][c] - f[c]) * k; });
    const olhar = this.#paraOnde();
    this.olhar = this.olhar.map((v, i) => v + (olhar[i] - v) * kOlhar);
    const cor = CORES[this.#modo === 'rosto' && HUMORES[this.#humor].cor || 'azul'];
    this.cor = this.cor.map((v, i) => v + (cor[i] - v) * k);

    const { g, canvas } = this;
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = `rgb(${this.cor.map(Math.round)})`;
    const dormindo = this.#modo === 'rosto' && this.#humor === 'dormindo';
    g.globalAlpha = dormindo ? (parado ? .7 : .625 + .175 * Math.sin(this.t * 1.3)) : 1;
    if (this.#modo === 'hora') this.#hora();
    else if (this.#modo === 'musica') this.#musica();
    else desenharOlhos([this.#viva(this.e), this.#viva(this.d)], this.olhar, this, (x, y) => this.#ponto(x, y));
  }

  #ponto(x, y) {
    if (x < 0 || y < 0 || x >= this.colunas || y >= this.linhas) return;
    const lado = this.celula - this.folga;
    this.g.fillRect(x * this.celula, y * this.celula, lado, lado);
  }

  // A forma do momento, com a piscada (de 3 a 6 s, às vezes dupla) e o pulso da fala.
  #viva(f) {
    if (calmo.matches) return f;
    let a = f.a;
    if (this.falando) a *= 1 + .12 * (Math.sin(this.t * 11) + Math.sin(this.t * 17.3)) / 2;
    if (['normal', 'pensando', 'confuso'].includes(this.#humor)) {
      const p = this.piscada, duracao = .14;
      if (this.t >= p.proxima) Object.assign(p, { inicio: this.t, dupla: Math.random() < .2, proxima: this.t + 3 + Math.random() * 3 });
      let desde = this.t - p.inicio;
      if (p.dupla && desde > duracao + .08) desde -= duracao + .08;
      if (desde <= duracao) a = Math.max(ALTURA_MINIMA, a * Math.abs(desde / duracao * 2 - 1));
    }
    return { ...f, a };
  }

  #paraOnde() {
    const parado = calmo.matches;
    switch (this.#humor) {
      case 'dormindo': case 'ouvindo': return [0, 0];
      case 'pensando': return [parado ? 2 : 3 * Math.sin(this.t * 2.2), -1.5];
      case 'triste': return [0, 1.5];
      case 'confuso': return this.alvo ?? [1.5, 0];
    }
    if (parado) return [0, 0];
    if (this.alvo) return this.alvo;
    const o = this.olhada; // sem cursor nem dedo, ele olha para os lados de vez em quando
    if (this.t >= o.proxima)
      Object.assign(o, { para: [(Math.random() * 2 - 1) * 3, (Math.random() * 2 - 1) * 1.2], fim: this.t + .6 + Math.random() * .8, proxima: this.t + 4 + Math.random() * 6 });
    return this.t < o.fim ? o.para : [0, 0];
  }

  #hora() {
    const texto = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), s = 4;
    const y = Math.floor((this.linhas - 7 * s) / 2);
    let x = Math.floor((this.colunas - 29 * s) / 2);
    for (const c of texto) {
      [...DIGITOS[c]].forEach((aceso, i) => {
        if (aceso === '1') for (let a = 0; a < s * s; a++) this.#ponto(x + (i % 5) * s + a % s, y + Math.floor(i / 5) * s + Math.floor(a / s));
      });
      x += 6 * s;
    }
  }

  #musica() {
    const parado = calmo.matches;
    for (let i = 0; i < 14; i++) {
      const v = parado ? .5 + .4 * Math.sin(i * 1.9 + this.faixa * 2) : .5 + .45 * Math.sin(this.t * (3 + i % 5) + i * 1.7 + this.faixa * 2);
      const h = Math.round(5 + v * 34);
      for (let y = 0; y < h; y++) if (y % 4 < 3) for (let x = 0; x < 6; x++) this.#ponto(8 + i * 8 + x, 48 - y);
    }
    const tocado = parado ? 50 : ((this.t - (this.inicioFaixa ?? 0)) * 6) % 112;
    for (let x = 0; x < 112; x++) if (x < tocado || x % 4 === 0) this.#ponto(8 + x, 56);
  }
}

// O olhar segue o cursor. No celular, segue o dedo, inclusive enquanto a página rola (por isso touchmove:
// o navegador cancela o pointermove assim que a rolagem começa).
if (typeof addEventListener === 'function') {
  let soltar;
  const olharPara = (x, y) => {
    clearTimeout(soltar);
    for (const t of telas) {
      if (!t.visivel) continue;
      const r = t.canvas.getBoundingClientRect();
      const alcance = Math.min(90, innerWidth / 9); // em tela estreita, o dedo percorre menos espaço
      t.alvo = [limitar((x - r.left - r.width / 2) / alcance, -3.5, 3.5), limitar((y - r.top - r.height / 2) / alcance, -2, 2.5)];
    }
  };
  const esquecer = () => { for (const t of telas) t.alvo = null; };
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') olharPara(e.clientX, e.clientY); }, { passive: true });
  for (const tipo of ['touchstart', 'touchmove']) addEventListener(tipo, e => olharPara(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  for (const tipo of ['touchend', 'touchcancel']) addEventListener(tipo, () => { clearTimeout(soltar); soltar = setTimeout(esquecer, 1200); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', esquecer);
  calmo.addEventListener('change', () => { telas.forEach(t => t.quadro(0)); acordar(); });
  // Sem animação, o relógio ainda precisa virar o minuto.
  setInterval(() => { if (calmo.matches) for (const t of telas) if (t.visivel && t.modo === 'hora') t.quadro(0); }, 10000);
}
export { calmo };

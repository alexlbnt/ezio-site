import { Tela, HUMORES, calmo } from './olhos.js';

const $ = id => document.getElementById(id);

// Em tela estreita há menos colunas, para cada pixel continuar visível.
const rosto = new Tela($('rosto'), {
  medidas: l => l < 560 ? { colunas: 96, linhas: 54, escala: 2.2 } : { colunas: 176, linhas: 54, escala: 3 },
});
const ilha = new Tela($('ilha'), { medidas: () => ({ colunas: 46, linhas: 22, escala: 1 }), grade: false });
const oled = new Tela($('oled'), { medidas: () => ({ colunas: 128, linhas: 64, escala: 2.8 }) });

function marcar(grupo, botao) {
  for (const b of grupo.children) b.setAttribute('aria-pressed', b === botao);
}
function criarBotao(texto, acao, pai) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = texto;
  b.onclick = () => acao(b);
  pai.append(b);
  return b;
}

for (const [id, h] of Object.entries(HUMORES))
  criarBotao(h.nome, b => { rosto.humor = id; marcar($('humores'), b); }, $('humores'));
marcar($('humores'), $('humores').firstChild);

// Conversas de exemplo, com dados inventados: cada passo é [humor, fala do Ezio, respostas possíveis].
const PEDIDOS = [
  ['Ezio, passa a reunião para as dez', ['normal', 'Reunião com a equipe, segunda, das 10h às 10h30. Confirma?', [
    ['Sim', ['feliz', 'Pronto. A reunião agora começa às 10h.']],
    ['Não, às onze', ['normal', 'Segunda, das 11h às 11h30. Confirma?', [
      ['Sim', ['feliz', 'Pronto. Ficou para as 11h.']],
      ['Não', ['normal', 'Certo, não mudei nada.']]]]]]]],
  ['Ezio, quais são as minhas tarefas?', ['normal', 'Uma pendente: pagar o boleto, com prazo para hoje. Já posso riscar?', [
    ['Sim', ['feliz', 'Feito. Nenhuma tarefa pendente.']],
    ['Ainda não', ['normal', 'Certo, continua na lista.']]]]],
  ['Ezio, lembra que eu prefiro café sem açúcar', ['feliz', 'Guardado. Café sem açúcar.']],
  ['Ezio, bloqueia a tela', ['surpreso', 'Bloquear a tela agora. Confirma?', [
    ['Sim', ['dormindo', 'Tela bloqueada.']],
    ['Não', ['normal', 'Certo, deixei como está.']]]]],
];

const esperar = ms => new Promise(r => setTimeout(r, calmo.matches ? 0 : ms));
let vez = 0;
async function passo(voce, [humor, fala, opcoes = []]) {
  const minha = ++vez;
  // O botão clicado vai sumir: o foco do teclado passa para a fala, em vez de voltar ao topo da página.
  if ($('resposta').contains(document.activeElement)) $('fala').focus({ preventScroll: true });
  $('voce').textContent = `“${voce}”`;
  $('resposta').replaceChildren();
  $('fala').textContent = '';
  ilha.falando = false;
  ilha.humor = 'ouvindo';
  await esperar(800);
  if (minha !== vez) return;
  ilha.humor = 'pensando';
  await esperar(900);
  if (minha !== vez) return;
  ilha.humor = humor;
  ilha.falando = humor !== 'dormindo';
  $('fala').textContent = fala;
  for (const [texto, proximo] of opcoes) criarBotao(texto, () => passo(texto, proximo), $('resposta'));
  await esperar(fala.length * 55);
  if (minha === vez) ilha.falando = false;
}
for (const [frase, p] of PEDIDOS)
  criarBotao(frase, b => { marcar($('pedidos'), b); passo(frase, p); }, $('pedidos'));
marcar($('pedidos'), $('pedidos').firstChild);

// A primeira conversa só começa quando aparece na tela.
const primeira = new IntersectionObserver(([x]) => {
  if (!x.isIntersecting) return;
  primeira.disconnect();
  if (!vez) passo(...PEDIDOS[0]);
}, { threshold: .4 });
primeira.observe($('pedidos').nextElementSibling);

const MODOS = [['rosto', 'Na tela: os olhos'], ['hora', 'Na tela: a hora'], ['musica', 'Na tela: a música']];
let modo = 0;
function mostrar(i, aviso = MODOS[i][1]) {
  modo = i;
  oled.modo = MODOS[i][0];
  $('estadoOled').textContent = aviso;
}
// O disco gira e o LED acende mais forte por um instante, para mostrar que o relógio percebeu o toque.
let giro = 0;
function piscarLed() {
  $('disco').style.transform = `rotate(${giro += 45}deg)`;
  $('led').classList.add('aceso');
  clearTimeout(piscarLed.fim);
  piscarLed.fim = setTimeout(() => $('led').classList.remove('aceso'), 350);
}
$('modo').onclick = () => { mostrar((modo + 1) % MODOS.length); piscarLed(); };
$('proxima').onclick = () => {
  oled.faixa++;
  oled.inicioFaixa = oled.t;
  mostrar(2, oled.faixa % 2 ? 'O PC passou para a próxima música' : 'O PC passou para mais uma música');
  piscarLed();
};

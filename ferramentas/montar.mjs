// Monta public/*.html a partir de um cabeçalho e um rodapé comuns.
// O endereço e os dados pendentes ficam só em site.json. Uso: node ferramentas/montar.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const raiz = new URL('../', import.meta.url);
const ler = c => readFileSync(new URL(c, raiz), 'utf8');
const site = JSON.parse(ler('site.json'));
const pendente = (valor, texto) => valor || `<span class="pendente">${texto}</span>`;
const VARIAVEIS = {
  DATA: pendente(site.dataDaPolitica, '[data a informar]'),
  CONTATO: site.contato ? `<a href="mailto:${site.contato}">${site.contato}</a>` : pendente('', '[e-mail a informar]'),
};

const PAGINAS = [
  { arquivo: 'index', caminho: '/', titulo: 'Ezio, assistente de voz no PC e no relógio', script: 'inicio',
    descricao: 'Ezio é um assistente pessoal em português que conversa por voz no Windows e mostra o rosto num relógio com tela OLED.' },
  { arquivo: 'privacidade', caminho: '/privacidade', titulo: 'Política de privacidade do Ezio',
    descricao: 'Quais dados o assistente Ezio usa, para onde eles vão e como apagá-los.' },
  { arquivo: '404', titulo: 'Página não encontrada | Ezio', script: 'perdido', descricao: 'Esta página não existe no site do Ezio.' },
];

for (const p of PAGINAS) {
  const url = c => (site.endereco || '') + c;
  const social = p.caminho ? `
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${p.titulo}">
<meta property="og:description" content="${p.descricao}">
<meta property="og:image" content="${url('/compartilhar.png')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Os dois olhos azuis de pixel do Ezio numa tela preta">
<meta name="twitter:card" content="summary_large_image">${site.endereco ? `
<meta property="og:url" content="${url(p.caminho)}">
<link rel="canonical" href="${url(p.caminho)}">` : ''}` : '\n<meta name="robots" content="noindex">';
  const corpo = ler(`paginas/${p.arquivo}.html`).replace(/\{\{(\w+)\}\}/g, (_, v) => VARIAVEIS[v]);
  const ancora = p.caminho === '/' ? '' : '/';
  writeFileSync(new URL(`public/${p.arquivo}.html`, raiz), `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.titulo}</title>
<meta name="description" content="${p.descricao}">
<meta name="theme-color" content="#7dd3fc">${social}
<link rel="icon" href="/icone.svg" type="image/svg+xml">
<link rel="icon" href="/icone-48.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="/icone-180.png">
<link rel="preload" href="/fontes/handjet.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fontes/familjen-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css">${p.script ? `
<script type="module" src="/js/${p.script}.js"></script>` : ''}
</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <a class="marca" href="/">Ezio</a>
  <nav aria-label="Principal">
    <a href="${ancora}#computador">No PC</a>
    <a href="${ancora}#relogio">No relógio</a>
    <a href="/privacidade"${p.arquivo === 'privacidade' ? ' aria-current="page"' : ''}>Privacidade</a>
  </nav>
</header>

${corpo.trim()}

<footer class="tinta">
  <p>Projeto pessoal de Alexandre Lopes. Não está à venda e não tem cadastro.</p>
  <nav aria-label="Rodapé">
    <a href="/privacidade">Política de privacidade</a>
    <a href="https://github.com/alexlbnt/Ezio-Brain">Código no GitHub</a>
  </nav>
</footer>
</body>
</html>
`);
}
const faltam = ['endereco', 'contato', 'dataDaPolitica'].filter(c => !site[c]);
console.log(faltam.length ? `Montado. Falta preencher em site.json: ${faltam.join(', ')}.` : 'Montado.');

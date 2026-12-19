# Site do Ezio

Site estático, sem dependências. A pasta publicada é `public/`.

- `paginas/`: o conteúdo de cada página.
- `site.json`: endereço do site, e-mail de contato e data da política. Vazio = aparece marcado como pendente.
- `node ferramentas/montar.mjs`: gera os HTML de `public/`. Rode depois de mudar `paginas/` ou `site.json`.
- `node ferramentas/gerar-imagens.mjs`: gera o ícone e a imagem de compartilhamento.
- `node ferramentas/servir.mjs`: abre o site em http://localhost:4173.

## Publicação

A Vercel publica sozinha cada envio para a `main` em https://ezio-assistente.vercel.app. Ela não monta as páginas:
rode `node ferramentas/montar.mjs` e inclua os arquivos de `public/` no commit.

As fontes Handjet e Familjen Grotesk têm licença SIL OFL (textos em `public/fontes/`).

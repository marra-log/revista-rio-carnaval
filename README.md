# Revista Rio Carnaval e Turismo

Site da revista digital: flipbook, hemeroteca, notícias, agenda, turismo com mapa, comunidade, assinatura, loja e área de anunciantes. Bilíngue (PT/EN) e instalável no celular (PWA).

Site estático: não precisa de build. A Vercel publica direto a partir do GitHub.

## Onde mexer

| O que | Arquivo |
|---|---|
| Edições, notícias, agenda, galeria, roteiros, mapa, enquete, planos, loja | `js/data.js` |
| WhatsApp, e-mail, Instagram, data do Carnaval, endpoint de formulário | `CONFIG` no topo de `js/data.js` |
| Textos fixos da interface (PT e EN) | `js/i18n.js` |
| Visual (cores, fontes, layout) | `css/style.css` |
| Flipbook e capas | `js/flipbook.js` |
| Ilustrações (cenas do Rio e do Carnaval, produtos) | `js/art.js` |
| PDFs das edições | pasta `edicoes/` |

### Publicar uma edição nova
1. Coloque o PDF em `edicoes/` (ex.: `edicoes/carnaval-2028.pdf`).
2. Em `js/data.js`, adicione um item no começo de `EDITIONS` com `type: "pdf"` e `pdf: "edicoes/carnaval-2028.pdf"`.
3. Marque `current: true` na nova e tire da anterior. `premium: true` deixa o download só para assinantes.

Edições `type: "web"` montam as páginas a partir das matérias (lista `pages`).

### Publicar uma notícia
Adicione um item em `ARTICLES` com `slug`, `category`, `date`, `title`, `summary` e `body` (em `pt` e `en`).

### Fotos, vídeos e ilustrações
Enquanto não houver fotos reais, notícias, galeria, loja e páginas da revista usam ilustrações próprias (`js/art.js`). Para trocar por foto, suba a imagem em `assets/fotos/` e preencha o campo `img`:
- Notícia (`ARTICLES`): `img: "assets/fotos/sapucai.jpg"` (1200×800, JPG)
- Galeria (`GALLERY`): `img` para foto ou `youtube` com o id do vídeo
- Produto (`PRODUCTS`): `img: "assets/fotos/camiseta.jpg"` (quadrada, 800×800)

Na galeria, itens sem foto aparecem com a etiqueta "Ilustração".

### Banners de anunciantes
Em `BANNERS` (`js/data.js`) há dois espaços: `topo` (depois das notícias) e `meio` (antes de Comunidade). Para colocar o banner de um anunciante, suba as imagens em `assets/banners/` e preencha:
- `img`: versão para computador, 1200×300
- `imgMobile`: versão para celular, 640×320
- `link`: site do anunciante, e `alt`: descrição do banner

Vazio, o espaço mostra o anúncio da própria revista ("anuncie aqui").

### Imagem de compartilhamento
`assets/og.jpg` (1200×630) aparece quando o link é compartilhado no WhatsApp e nas redes. Quando o domínio final estiver definido, troque `content="assets/og.jpg"` no `index.html` pelo endereço completo (ex.: `https://revistariocarnaval.com.br/assets/og.jpg`).

### Depois de mudar arquivos
Aumente `VERSION` em `sw.js` (ex.: `rc-v2`) para o app instalado baixar a versão nova.

## O que já funciona
- Flipbook com páginas que viram (edição web e PDF via PDF.js), página dupla no computador e simples no celular
- Marcar páginas, lista de marcadas, compartilhar link direto da página (`#ler/<edição>/<página>`)
- Download de PDF com paywall para edições `premium`
- Hemeroteca com busca por título, ano e tema
- Notícias com filtro, leitura em modal, avaliação e comentários
- Agenda com filtro e botão "Salvar na agenda" (.ics)
- Galeria com fotos/vídeos (YouTube)
- Roteiros antes/durante/depois, mapa interativo (OpenStreetMap) com filtros, dicas e espaço de parceiros
- Enquete, newsletter, bloco do Instagram
- Planos de assinatura e loja com carrinho, ambos fechando pelo WhatsApp
- Área de anunciantes / media kit e espaços de banner
- PT/EN, busca geral, acessibilidade (tamanho de texto, alto contraste, teclado, leitor de tela)
- PWA: instalável e leitura offline

## O que ainda depende de backend (próximas fases)
- Painel administrativo (CMS) para a equipe publicar sem programador
- Login Google/Facebook e área de assinante real (hoje o paywall checa `localStorage`)
- Pagamento de assinatura e loja (hoje vai para o WhatsApp)
- Comentários, votos e newsletter compartilhados entre leitores (hoje ficam salvos no aparelho; preencha `CONFIG.formEndpoint` para enviar newsletter/contato a um serviço como Formspree)
- Push notifications e analytics avançado (o script do Vercel Web Analytics já está no HTML; ative no painel)
- Feed real do Instagram (precisa da API da Meta)

Datas da agenda estão marcadas como "a confirmar" e preços de planos/loja são de exemplo.

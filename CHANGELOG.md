# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e [SemVer](https://semver.org/lang/pt-BR/).

## [1.15.0] - 2026-12-31

### Adicionado
- Painel: o bloco "Vídeo" agora aceita links do Instagram (post ou Reels) e do TikTok, além de YouTube e Vimeo.
- Vídeos do Instagram e do TikTok aparecem com um botão "Assistir": só carregam depois do clique, então quem só lê o artigo não recebe cookies dessas plataformas.

### Alterado
- Política de privacidade: explica os vídeos de terceiros nos artigos.

## [1.14.0] - 2026-12-31

### Adicionado
- Painel: bloco "Vídeo do YouTube" no texto do artigo. Cola o link do YouTube (vídeo ou Shorts) ou do Vimeo e o vídeo aparece no artigo, no modo sem cookies do YouTube.

### Corrigido
- Colchetes escapados pelo painel apareciam com barra no artigo (`\[nome completo]`).
- Resumo quebrado em várias linhas pelo painel era cortado na primeira linha (lista de artigos e Google).

### Segurança
- Content-Security-Policy nas páginas do site (só carrega arquivos do próprio site; vídeos só do YouTube sem cookies e do Vimeo).
- HSTS (o navegador sempre usa HTTPS) e Cross-Origin-Opener-Policy.

## [1.13.0] - 2026-12-29

### Alterado
- Lista de artigos: o mais recente aparece em destaque (foto à esquerda, texto à direita, linha inteira). Na página inicial, o destaque só acontece quando há um único artigo.
- Menos espaço entre o título da seção e os cartões.

## [1.12.1] - 2026-12-29

### Corrigido
- Estilos novos não apareciam por causa do cache de 7 dias: `/assets/css/*` agora é revalidado a cada visita, e o `artigos.css` ganhou `?v=1.12.1` para quem já tinha a versão antiga guardada. Ao mudar o CSS dos artigos, aumente esse número.

## [1.12.0] - 2026-12-29

### Adicionado
- Página do artigo: caixa "Sobre a autora" (foto, nome, OAB e áreas) antes da chamada de contato.
- Painel: campo opcional "Publicado originalmente em", que mostra o link de origem no fim do artigo.

## [1.11.0] - 2026-12-29

### Adicionado
- Página inicial: seção "Direito digital, explicado com clareza" (#artigos-recentes) com os 3 artigos mais novos em cartões com foto e o link "Ver todos os artigos". O build preenche a seção entre os marcadores `<!-- artigos-recentes -->` e `<!-- /artigos-recentes -->`.

### Alterado
- O link "Ler os artigos da Dra. Danielle" da seção de guias saiu: a nova seção faz esse papel.

## [1.10.1] - 2026-12-29

### Alterado
- Página do artigo: a foto de capa tem altura limitada (300 px no computador, 240 px no celular), e menos espaço no topo, para o texto começar na primeira tela.

## [1.10.0] - 2026-12-29

### Alterado
- Lista de artigos: cada cartão mostra a foto de capa em cima (sem capa, aparece um bloco com as iniciais DC).
- Texto abaixo do título da lista: "Artigos sobre direito digital e direito gamer escritos pela Dra. Danielle Custodio."

## [1.9.2] - 2026-12-28

### Corrigido
- Painel de artigos: a data agora é salva como `2026-12-28T15:26` (antes saía `28/12/2026T15:26` e o gerador ignorava o artigo).
- Painel de artigos: o nome do arquivo (e o endereço do artigo) agora vem do título (`identifier_field: titulo`).
- Gerador: entende também datas no formato brasileiro e usa o título como endereço para arquivos criados antes da correção.

## [1.9.1] - 2026-12-24

### Adicionado
- Arquivo de verificação do Google Search Console (`googlead04eb7e3174bbcb.html`). Precisa ficar no site para a verificação continuar valendo.
- `.htmlvalidateignore` para o validador de HTML não tratar esse arquivo como página.

 - 2026-12-24

### Adicionado
- Área de artigos: lista em `/artigos/` e uma página por artigo, com o mesmo topo, rodapé e fontes do site, aviso "conteúdo informativo" e botão "Falar pelo WhatsApp".
- Painel em `/admin/` (Decap CMS + Netlify Identity) para a Dra. Danielle escrever, salvar rascunhos e publicar sem depender de ninguém.
- `scripts/gerar-artigos.mjs`: gera as páginas e o `sitemap.xml` na Netlify, sem bibliotecas. Artigos têm dados para o Google (Article em JSON-LD, canonical, prévia de link).
- Link "Artigos" no menu e "Ler os artigos" embaixo dos guias na página inicial.
- Links de convite e de nova senha do painel são levados da página inicial para `/admin/`.
- Testes da área de artigos (com artigos de exemplo em `tests/fixtures/artigos`) e de acessibilidade das novas páginas.

### Alterado
- `netlify.toml`: build gera os artigos; `/scripts/*` e `/conteudo/*` não ficam públicos; `/admin/` não entra no Google nem em cache.
- CI e Lighthouse geram os artigos antes de testar.

## [1.8.0] - 2026-12-23

### Adicionado
- Rodapé com identificação da advogada em todas as páginas: "Danielle Custodio · OAB/RS 136.865 · Política de privacidade · Atendimento 100% online".
- Aviso "Cada caso é analisado individualmente." perto dos botões de WhatsApp.
- Selo ao lado de @daniellecustodio.adv no bloco de contato.
- Testes do rodapé com OAB, do e-mail clicável e da política publicada.

### Alterado
- Textos revisados pela Dra. Danielle conforme o Código de Ética da OAB: "Enviar pelo WhatsApp" virou "Falar pelo WhatsApp"; "Eu indico o melhor caminho" virou "Eu explico as opções possíveis"; "fale comigo" virou "entre em contato" na página Fui banido.
- E-mail de contato agora é clicável (mailto) na página principal e nas duas landing pages.
- Política de privacidade aprovada e publicada (CNPJ, base legal, compartilhamento, prazos de guarda, menores de idade). Saiu o aviso de rascunho.

## [1.7.0] - 2026-12-18

### Adicionado
- Seção "Guias gratuitos" logo depois do "Como trabalho", com dois banners grandes: "Fui banido, e agora?" (`/fui-banido`) e "O mínimo de direito que todo criador precisa saber" (`/criador-de-conteudo`).

### Alterado
- O card SOS BAN saiu de dentro do "Como trabalho", que ganhou o título "Como funciona o atendimento".

## [1.6.0] - 2026-12-18

### Adicionado
- Guia gratuito do criador em PDF, com botão "Baixar guia em PDF" no topo e no final da página `/criador-de-conteudo`.
- Testes do download e do arquivo PDF.

### Alterado
- Netlify: o PDF baixa como arquivo e fica guardado no navegador por só 1 hora, para atualizações aparecerem rápido.

## [1.5.1] - 2026-12-18

### Adicionado
- Link "Ver o guia do criador" no card "Criadores e streamers" do site, levando para `/criador-de-conteudo`.

## [1.5.0] - 2026-12-18

### Adicionado
- Landing page "Fui banido, e agora?" em `/fui-banido`, com checklist de provas que fica salvo no navegador.
- Landing page "Guia jurídico do criador" em `/criador-de-conteudo`.
- Botões de WhatsApp das landing pages com mensagem pronta para cada assunto.
- As duas páginas no sitemap, nos testes (Playwright e axe) e no Lighthouse.
- Fontes Tinos e Silkscreen negrito hospedadas no site, usadas pelas landing pages.

### Alterado
- Card "SOS BAN" do site leva para `/fui-banido` (antes ia para um link externo).
- No guia do criador, o link "Ver o guia SOS Ban" leva para `/fui-banido`.
- Nas landing pages: número de WhatsApp e e-mail iguais aos do site, imagens e estilos em arquivos próprios, sem Google Fonts, e cores ajustadas para o contraste mínimo de acessibilidade.

## [1.4.1] - 2026-12-18

### Corrigido
- E-mail de contato trocado para `advdaniellecustodio@gmail.com` (o endereço com o domínio ainda não existe).

## [1.4.0] - 2026-12-18

### Adicionado
- Tela de introdução "PRESS START" a cada visita: logo, barra de carregamento em pixel e cerca de 1 segundo de duração, com botão "Pular introdução" e tecla Esc. Se o JavaScript falhar, ela some sozinha.
- Entrada suave dos cards das áreas, dos posts do Instagram e dos títulos ao rolar a página.
- Barra de HP no checklist de documentos, em blocos, no estilo de jogo.
- Testes das animações: introdução, botão de pular, entrada ao rolar, barra de HP, "reduzir movimento" e funcionamento sem JavaScript.
- Teste de acessibilidade da tela de introdução.

### Acessibilidade
- Com "reduzir movimento" ligado no aparelho, a introdução não aparece e o conteúdo já vem pronto.

## [1.3.1] - 2026-12-18

### Corrigido
- Número de WhatsApp atualizado para +55 55 9209-0211 em todos os botões, no formulário, na página 404 e nos dados estruturados.

## [1.3.0] - 2026-12-18

### Adicionado
- Testes de acessibilidade com axe (WCAG 2.1 AA) nas três páginas.
- Lighthouse no CI, com nota mínima de 90 em velocidade e 95 em acessibilidade, boas práticas e SEO.
- Dados estruturados (Schema.org `LegalService`) para a busca do Google.
- Página 404 no visual do site, com botões para o início e para o WhatsApp.
- Política de privacidade (rascunho para revisão), com link no rodapé.
- Dependabot para as dependências de teste e as actions.
- Teste que confere o destino do card "SOS BAN" (guia externo).

### Alterado
- Fontes hospedadas no próprio site em vez do Google Fonts: mais rápido e sem enviar o IP dos visitantes ao Google.
- Removidas três famílias de fonte que não apareciam na página (Pixelify Sans, Caveat, Tinos). As fontes do visual continuam as mesmas.
- Dourado escuro ajustado de `#a8650a` para `#a16009`, e etiqueta do topo em dourado claro, para atingir o contraste mínimo de acessibilidade.

## [1.2.0] - 2026-12-18

### Adicionado
- Formulário de contato abre o WhatsApp da Dra. Danielle com a mensagem pronta (botão "Enviar pelo WhatsApp"), com botão de reserva caso o navegador bloqueie a nova aba.
- Botão flutuante de WhatsApp, sempre visível (no celular, só o ícone).
- `sitemap.xml`, endereço canônico e prévia de link com endereços completos do domínio `daniellecustodio.com.br`.
- `netlify.toml` com publicação, cabeçalhos de segurança, cache e bloqueio de arquivos internos.
- Testes do envio pelo WhatsApp, do nome obrigatório, do botão flutuante e da prévia de link.

### Alterado
- Hospedagem passa da Vercel para a Netlify (plano gratuito permite uso comercial).
- Rodapé com espaço para o botão flutuante não cobrir o texto.

### Removido
- `vercel.json`.

## [1.1.0] - 2026-12-18

### Adicionado
- Testes automáticos com Playwright (computador e celular) no CI.
- Favicon e ícone para tela inicial do celular.
- Prévia de link (Open Graph) para WhatsApp, Instagram e LinkedIn.
- `robots.txt` e cache para os arquivos de `assets/`.
- `package.json` com os comandos `dev`, `validar` e `test`.

### Alterado
- CSS, JavaScript e imagens separados do HTML em `assets/` (o `index.html` caiu de 400 KB para 30 KB).
- Imagens abaixo da dobra carregam só quando aparecem na tela (`loading="lazy"`).
- README com prints, estrutura e instruções.

### Removido
- Script do painel de artigos, que dependia da plataforma onde o site foi gerado e não funcionava fora dela.
- Foto duplicada.

## [1.0.0] - 2026-12-18

### Adicionado
- Primeira versão do site (página única).
- Configuração da Vercel com cabeçalhos de segurança.
- Verificação automática do HTML no GitHub Actions.

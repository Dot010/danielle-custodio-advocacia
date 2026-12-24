# Danielle Custodio Advocacia

[![CI](https://github.com/Dot010/danielle-custodio-advocacia/actions/workflows/ci.yml/badge.svg)](https://github.com/Dot010/danielle-custodio-advocacia/actions/workflows/ci.yml)

Site institucional da Dra. Danielle Custodio, advogada de **Direito Digital e Direito Gamer**.

| Velocidade | Acessibilidade | Boas práticas | SEO |
| :---: | :---: | :---: | :---: |
| 100 | 100 | 100 | 100 |

<sub>Notas do Lighthouse, medidas a cada push no CI. O CI reprova se alguma cair abaixo de 90 (velocidade) ou 95 (demais).</sub>

<p align="center">
  <img src="docs/tela-computador.png" alt="Página inicial no computador" width="72%">
  <img src="docs/tela-celular.png" alt="Página inicial no celular" width="22%">
</p>

## Sobre o projeto

Site estático: HTML, CSS e JavaScript puros, sem framework e sem etapa de build. Abre direto no navegador e pode ser hospedado em qualquer serviço de site estático.

HTML puro foi uma escolha: é uma página institucional que muda pouco, então um framework traria dependências e manutenção sem ganho para quem visita. CSS, JavaScript, imagens e fontes já ficam separados em `assets/`, o que facilita migrar para um gerador de site (como o Astro) se um dia houver blog com várias páginas.

| Seção | Conteúdo |
| --- | --- |
| `#inicio` | Apresentação e chamada para consulta |
| `#sobre` | Sobre a advogada |
| `#areas` | Áreas de atuação |
| `#metodo` | Como funciona o atendimento, com checklist de documentos |
| `#guias` | Guias gratuitos: banners para as duas landing pages |
| `#duvidas` | Perguntas frequentes |
| `#conteudo` | Instagram e TikTok |
| `#contato` | WhatsApp e formulário que abre o WhatsApp com a mensagem pronta |

## Landing pages

| Endereço | Página | Para quê |
| --- | --- | --- |
| `/fui-banido` | Fui banido, e agora? | Quem teve conta de jogo ou rede social banida. O banner "SOS BAN" da seção Guias gratuitos leva para cá. |
| `/criador-de-conteudo` | Guia jurídico do criador | Streamers, youtubers, cosplayers e outros criadores. O banner da seção Guias gratuitos e o card "Criadores e streamers" levam para cá. |

O guia do criador tem botões para baixar o **Guia gratuito do criador em PDF** (`assets/docs/Guia-do-Criador-Danielle-Custodio.pdf`). Para atualizar o guia, substitua o arquivo mantendo o mesmo nome.

As duas servem de destino para anúncios (Google Ads) e têm botões de WhatsApp com mensagem pronta para cada assunto.

## Estrutura

```
.
├── index.html                  # página principal
├── fui-banido.html            # landing page SOS Ban (/fui-banido)
├── criador-de-conteudo.html   # guia jurídico do criador (/criador-de-conteudo)
├── politica-de-privacidade.html
├── 404.html                    # página de erro
├── admin/                      # painel de artigos (Decap CMS): index.html e config.yml
├── conteudo/artigos/           # artigos escritos no painel (um .md por artigo)
├── scripts/gerar-artigos.mjs   # transforma os .md em /artigos/ (roda na Netlify)
├── assets/
│   ├── css/estilo.css      # estilos (cores nas variáveis do :root)
│   ├── css/fontes.css      # fontes hospedadas no próprio site
│   ├── css/animacoes.css   # introdução PRESS START, entrada ao rolar e barra de HP
│   ├── css/artigos.css     # lista e página de artigo
│   ├── css/fui-banido.css, css/criador-de-conteudo.css   # estilos das landing pages
│   ├── docs/               # guia do criador em PDF
│   ├── fonts/              # arquivos das fontes (licença SIL OFL)
│   ├── js/site.js          # checklist e envio da mensagem pelo WhatsApp
│   ├── js/animacoes.js     # controla a introdução e a entrada ao rolar
│   ├── js/fui-banido.js    # checklist de provas da página SOS Ban
│   └── img/                # fotos, logos, ícones e imagem de prévia (img/artigos: imagens enviadas pelo painel)
├── tests/                  # testes automáticos (Playwright + axe)
├── lighthouserc.json       # metas do Lighthouse
├── docs/                   # prints usados neste README
├── favicon.ico
├── robots.txt
├── sitemap.xml
└── netlify.toml            # publicação, cabeçalhos de segurança e cache
```

## Rodar localmente

Requer Node.js 20 ou mais novo.

```bash
npm install
npm run dev        # gera os artigos e abre em http://localhost:3000
```

## Artigos

A Dra. Danielle escreve e publica artigos sozinha, em **daniellecustodio.com.br/admin**, com e-mail e senha. Não precisa de conta no GitHub.

Como funciona:

1. O painel ([Decap CMS](https://decapcms.org)) salva cada artigo como um arquivo `.md` em `conteudo/artigos/`, com um commit neste repositório.
2. A Netlify percebe o commit e roda `node scripts/gerar-artigos.mjs`, que cria `/artigos/` (lista), `/artigos/<nome>` (cada artigo) e atualiza o `sitemap.xml`.
3. Em cerca de 1 minuto o artigo está no ar. Artigos marcados como **Rascunho** ficam salvos, mas não aparecem.

O script não usa bibliotecas: o texto do painel vira HTML com o mesmo topo, rodapé e fontes do site. HTML digitado no texto aparece como texto (nunca vira código).

### Ativar o login (uma vez, no painel da Netlify)

1. **Project configuration → Identity → Enable Identity.**
2. Em **Registration**, escolher **Invite only** (ninguém se cadastra sozinho).
3. Em **Services → Git Gateway**, clicar em **Enable Git Gateway**.
4. Em **Identity → Invite users**, convidar o e-mail da Dra. Danielle. Ela recebe o convite, cria a senha e já entra no painel.

## Qualidade

```bash
npm run validar    # valida o HTML das três páginas
npx playwright install chromium   # só na primeira vez
npm test           # testes no computador e no celular
npm run lighthouse # notas de velocidade, acessibilidade, boas práticas e SEO
```

A cada push e pull request, o GitHub Actions roda três jobs:

- **Valida HTML**: estrutura das páginas e sitemap.
- **Testes (Playwright)**: no computador e no celular, conferem que a página abre sem erros, que todas as imagens carregam, que o formulário abre o WhatsApp da Dra. Danielle com a mensagem pronta **sem enviar dados para nenhum servidor**, que o nome é obrigatório, que o botão flutuante de WhatsApp fica sempre visível, que a prévia de link usa endereços completos, que o card "SOS BAN" leva ao guia e que não há rolagem lateral no celular. Também roda o **axe**, que verifica acessibilidade (WCAG 2.1 AA: contraste, rótulos, nomes de botões) nas três páginas.
- **Lighthouse**: mede as notas e reprova se caírem.

O Dependabot abre atualizações das dependências de teste e das actions.

## Animações

- **PRESS START:** a cada visita, uma tela com o logo e uma barra de carregamento em pixel por cerca de 1 segundo. Pode ser pulada pelo botão ou pela tecla Esc. A marcação dela está no topo do `index.html`; se o JavaScript falhar, o CSS a esconde sozinho.
- **Ao rolar:** cards, posts e títulos surgem suavemente, um depois do outro.
- **Barra de HP:** o progresso do checklist aparece como uma barra de vida.

Quem ativou "reduzir movimento" no aparelho não vê a introdução nem as animações.

## Privacidade

O site não usa cookies, analytics nem formulário com servidor, e as fontes ficam no próprio site, então nenhuma visita é enviada ao Google. A mensagem de contato é montada no próprio navegador e só sai dele quando a pessoa confirma o envio no WhatsApp. Os detalhes estão em `politica-de-privacidade.html`. O checklist guarda o progresso só no navegador de quem usa (`localStorage`).

## Publicação

Hospedado na **Netlify** (plano Free, que permite uso comercial), ligado a este repositório: cada push na `main` publica uma nova versão. As configurações ficam em `netlify.toml`, então não é preciso preencher nada no painel além de importar o repositório.

### Domínio

O domínio `daniellecustodio.com.br` é registrado no Registro.br. Para ligar à Netlify:

1. Na Netlify: **Domain management → Add a domain** → `daniellecustodio.com.br`.
2. A Netlify mostra os registros DNS (normalmente um `A` para o domínio e um `CNAME` para o `www`).
3. No Registro.br: domínio → **DNS → Editar zona** → cadastrar os registros exatamente como a Netlify mostrou.
4. Aguardar a propagação. O HTTPS é ativado automaticamente.

O endereço do site também aparece em `index.html` (canonical e prévia de link), `sitemap.xml` e `robots.txt`. Se o domínio mudar, atualize os três.

## Pendências

- [x] Política de privacidade aprovada e publicada.
- [ ] E-mail com o domínio (ex.: `contato@daniellecustodio.com.br`): por enquanto o site usa `advdaniellecustodio@gmail.com`.
- [x] Ligar o domínio `daniellecustodio.com.br` na hospedagem.
- [x] Revisão dos textos pela Dra. Danielle (regras de publicidade da OAB).
- [x] Seção de artigos com painel.
- [x] Cadastrar o site no Google Search Console (arquivo `googlead04eb7e3174bbcb.html` na raiz: não apagar).
- [ ] Criar o Perfil da Empresa no Google (depois da troca do nome do escritório).

## Direitos

© 2026 Danielle Custodio Advocacia. Todos os direitos reservados. Textos, fotos e marca pertencem ao escritório.

# Danielle Custodio Advocacia

[![CI](https://github.com/Dot010/danielle-custodio-advocacia/actions/workflows/ci.yml/badge.svg)](https://github.com/Dot010/danielle-custodio-advocacia/actions/workflows/ci.yml)

Site institucional da Dra. Danielle Custodio, advogada de **Direito Digital e Direito Gamer**.

<p align="center">
  <img src="docs/tela-computador.png" alt="Página inicial no computador" width="72%">
  <img src="docs/tela-celular.png" alt="Página inicial no celular" width="22%">
</p>

## Sobre o projeto

Site estático de página única: HTML, CSS e JavaScript puros, sem framework e sem etapa de build. Abre direto no navegador e pode ser hospedado em qualquer serviço de site estático.

| Seção | Conteúdo |
| --- | --- |
| `#inicio` | Apresentação e chamada para consulta |
| `#sobre` | Sobre a advogada |
| `#areas` | Áreas de atuação |
| `#metodo` | Como funciona o atendimento, com checklist de documentos |
| `#duvidas` | Perguntas frequentes |
| `#conteudo` | Instagram e TikTok |
| `#contato` | WhatsApp e formulário que monta a mensagem |

## Estrutura

```
.
├── index.html              # página
├── assets/
│   ├── css/estilo.css      # estilos (cores nas variáveis do :root)
│   ├── js/site.js          # checklist e formulário de mensagem
│   └── img/                # fotos, logos, ícones e imagem de prévia
├── tests/site.spec.js      # testes automáticos (Playwright)
├── docs/                   # prints usados neste README
├── favicon.ico
├── robots.txt
└── vercel.json             # cabeçalhos de segurança e cache
```

## Rodar localmente

Requer Node.js 20 ou mais novo.

```bash
npm install
npm run dev        # abre em http://localhost:3000
```

## Qualidade

```bash
npm run validar    # valida o HTML
npx playwright install chromium   # só na primeira vez
npm test           # testes no computador e no celular
```

Os testes conferem que a página abre sem erros, que todas as imagens carregam, que o formulário monta a mensagem **sem enviar dados para fora**, que o checklist conta os itens, que os links de contato estão certos e que não há rolagem lateral no celular.

O GitHub Actions roda a validação e os testes a cada push e pull request.

## Privacidade

O site não usa cookies, analytics nem formulário com servidor. A mensagem de contato é montada no próprio navegador para a pessoa copiar e mandar pelo WhatsApp. O checklist guarda o progresso só no navegador de quem usa (`localStorage`).

## Publicação

Qualquer hospedagem de site estático. Na Vercel:

- Framework Preset: **Other**
- Build Command: *(vazio)*
- Output Directory: `.`

## Pendências

- [ ] Trocar o link do botão do banner (aponta para `claude.ai/artifact/...`, que o público não acessa). Depois, remover o `.fixme` do último teste em `tests/site.spec.js`.
- [ ] Com o domínio definido: trocar `og:image` por endereço completo (`https://dominio/assets/img/og-imagem.jpg`) e criar `sitemap.xml`.
- [ ] Seção de artigos.

## Direitos

© 2026 Danielle Custodio Advocacia. Todos os direitos reservados. Textos, fotos e marca pertencem ao escritório.

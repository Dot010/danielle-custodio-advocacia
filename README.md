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
| `#contato` | WhatsApp e formulário que abre o WhatsApp com a mensagem pronta |

## Estrutura

```
.
├── index.html              # página
├── assets/
│   ├── css/estilo.css      # estilos (cores nas variáveis do :root)
│   ├── js/site.js          # checklist e envio da mensagem pelo WhatsApp
│   └── img/                # fotos, logos, ícones e imagem de prévia
├── tests/site.spec.js      # testes automáticos (Playwright)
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
npm run dev        # abre em http://localhost:3000
```

## Qualidade

```bash
npm run validar    # valida o HTML
npx playwright install chromium   # só na primeira vez
npm test           # testes no computador e no celular
```

Os testes conferem que a página abre sem erros, que todas as imagens carregam, que o formulário abre o WhatsApp da Dra. Danielle com a mensagem pronta **sem enviar dados para nenhum servidor**, que o nome é obrigatório, que o botão flutuante de WhatsApp fica sempre visível, que a prévia de link usa endereços completos, que o checklist conta os itens e que não há rolagem lateral no celular.

O GitHub Actions roda a validação e os testes a cada push e pull request.

## Privacidade

O site não usa cookies, analytics nem formulário com servidor. A mensagem de contato é montada no próprio navegador e só sai dele quando a pessoa confirma o envio no WhatsApp. O checklist guarda o progresso só no navegador de quem usa (`localStorage`).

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

- [ ] Trocar o link do botão do banner (aponta para `claude.ai/artifact/...`, que o público não acessa). Depois, remover o `.fixme` do último teste em `tests/site.spec.js`.
- [ ] Ligar o domínio `daniellecustodio.com.br` na hospedagem.
- [ ] Revisão dos textos pela Dra. Danielle (regras de publicidade da OAB).
- [ ] Seção de artigos.

## Direitos

© 2026 Danielle Custodio Advocacia. Todos os direitos reservados. Textos, fotos e marca pertencem ao escritório.

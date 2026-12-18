# Danielle Custodio Advocacia

Site institucional da Dra. Danielle Custodio — Direito Digital e Direito Gamer.

Página única em HTML, sem build e sem dependências: abre direto no navegador.

## Seções

| Âncora | Conteúdo |
| --- | --- |
| `#inicio` | Apresentação e chamada para contato |
| `#sobre` | Sobre a advogada |
| `#areas` | Áreas de atuação |
| `#metodo` | Como funciona o atendimento |
| `#duvidas` | Perguntas frequentes |
| `#conteudo` | Instagram e TikTok |
| `#contato` | WhatsApp e formulário que monta a mensagem |

## Rodar localmente

Abra o `index.html` no navegador. Ou, para servir como em produção:

```bash
npx serve .
```

## Publicação

Hospedagem estática na Vercel, ligada a este repositório. Cada push na `main` publica uma nova versão.

- Framework preset: **Other**
- Build command: *(vazio)*
- Output directory: `.`

Os cabeçalhos de segurança ficam em `vercel.json`.

## Como editar

Textos, links e cores estão no próprio `index.html`. As cores ficam nas variáveis CSS no início do arquivo (`:root`).

Depois de editar:

```bash
git add index.html
git commit -m "Descreve a alteração"
git push
```

## Privacidade

O formulário de contato **não envia dados para nenhum servidor**: ele só monta o texto da mensagem para a pessoa copiar e mandar pelo WhatsApp.

## Pendências

- [ ] Trocar o link do botão do banner (hoje aponta para `claude.ai/artifact/...`, que o público não acessa)
- [ ] Seção de artigos (o código antigo de painel está no arquivo, mas inativo)

## Licença

© 2026 Danielle Custodio Advocacia. Todos os direitos reservados.

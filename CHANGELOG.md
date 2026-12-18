# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e [SemVer](https://semver.org/lang/pt-BR/).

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

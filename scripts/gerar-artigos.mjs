// Gera a área de artigos a partir dos textos que a Dra. Danielle escreve no painel (/admin).
//
// Entrada: conteudo/artigos/*.md  (cada arquivo = um artigo, salvo pelo painel)
// Saída:   artigos/index.html      (lista de artigos)
//          artigos/<nome>.html     (uma página por artigo)
//          sitemap.xml             (páginas fixas + artigos)
//
// Roda na Netlify a cada publicação (ver netlify.toml) e não usa nenhuma biblioteca:
// só Node.js. Para testar no computador: npm run artigos
//
// Variáveis opcionais (usadas pelos testes):
//   ARTIGOS_DIR  pasta de onde ler os .md (padrão: conteudo/artigos)
//   SEM_SITEMAP  se for "1", não reescreve o sitemap.xml

import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { join, basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://daniellecustodio.com.br";
const ENTRADA = join(RAIZ, process.env.ARTIGOS_DIR || "conteudo/artigos");
const SAIDA = join(RAIZ, "artigos");
const WHATSAPP = "https://wa.me/555592090211?text=" + encodeURIComponent("Olá, Dra. Danielle. Li um artigo no seu site e gostaria de conversar sobre o meu caso.");

// Páginas fixas do sitemap. Atualize a data quando mudar uma delas.
const PAGINAS_FIXAS = [
  ["/", "2026-12-23"],
  ["/politica-de-privacidade", "2026-12-23"],
  ["/fui-banido", "2026-12-23"],
  ["/criador-de-conteudo", "2026-12-23"],
  ["/artigos/", "2026-12-24"],
];

// ---------- Leitura do arquivo do painel (cabeçalho YAML simples + texto em Markdown) ----------

function lerArquivo(texto) {
  const m = texto.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { dados: {}, corpo: texto };
  const dados = {};
  const linhas = m[1].split("\n");
  for (let i = 0; i < linhas.length; i++) {
    const l = linhas[i].match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!l) continue;
    let [, chave, valor] = l;
    if (/^[>|][-+]?$/.test(valor)) {
      // Texto em várias linhas (ex.: "resumo: >-")
      const partes = [];
      while (i + 1 < linhas.length && (/^\s+/.test(linhas[i + 1]) || linhas[i + 1] === "")) partes.push(linhas[++i].trim());
      valor = valor.startsWith(">") ? partes.join(" ").replace(/\s+/g, " ").trim() : partes.join("\n").trim();
    } else if (valor !== "" && !/^["']/.test(valor)) {
      // Texto simples que o painel quebrou em várias linhas (linhas seguintes com recuo).
      while (i + 1 < linhas.length && /^\s+\S/.test(linhas[i + 1])) valor += " " + linhas[++i].trim();
    } else if (/^".*"$/.test(valor)) {
      valor = valor.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    } else if (/^'.*'$/.test(valor)) {
      valor = valor.slice(1, -1).replace(/''/g, "'");
    }
    if (valor === "true") valor = true;
    else if (valor === "false") valor = false;
    dados[chave] = valor;
  }
  return { dados, corpo: m[2] };
}

// ---------- Markdown -> HTML (o que o editor do painel produz) ----------

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function urlSegura(u) {
  u = String(u).trim();
  return /^(https?:|mailto:|tel:|\/|#)/i.test(u) ? u : "#";
}

function inline(texto) {
  const guardados = [];
  const guardar = (html) => `\u0000${guardados.push(html) - 1}\u0000`;
  let s = texto;
  // Caracteres escapados pelo editor do painel (ex.: \[nome\]) aparecem sem a barra.
  s = s.replace(/\\([\\`*_{}\[\]()#+\-.!|>~<])/g, (_, c) => guardar(esc(c)));
  s = s.replace(/`([^`]+)`/g, (_, c) => guardar(`<code>${esc(c)}</code>`));
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_, alt, src) => guardar(`<img src="${esc(urlSegura(src))}" alt="${esc(alt)}" loading="lazy">`));
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_, txt, href) => {
    const url = urlSegura(href);
    const externo = /^https?:/i.test(url) && !url.startsWith(SITE);
    return guardar(`<a href="${esc(url)}"${externo ? ' target="_blank" rel="noopener"' : ""}>${inline(txt)}</a>`);
  });
  s = esc(s);
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/__([^_]+)__/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>").replace(/(^|[^\w_])_([^_\s][^_]*)_(?!\w)/g, "$1<em>$2</em>");
  s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  s = s.replace(/ {2,}\n|\\\n/g, "<br>\n");
  return s.replace(/\u0000(\d+)\u0000/g, (_, n) => guardados[+n]);
}

// Vídeo colado no painel (bloco "Vídeo"). YouTube no modo sem cookies; Instagram e TikTok só depois do clique.
function video(url) {
  let m, src = "", vertical = false;
  if ((m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/))) {
    src = `https://www.youtube-nocookie.com/embed/${m[1]}`;
    vertical = /\/shorts\//.test(url);
  } else if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/))) {
    src = `https://player.vimeo.com/video/${m[1]}?dnt=1`;
  }
  // Instagram e TikTok: só carregam depois do clique (antes disso, nenhum cookie dessas plataformas).
  let rede = "", social = "";
  if ((m = url.match(/instagram\.com\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/))) {
    rede = "Instagram";
    social = `https://www.instagram.com/${m[1].startsWith("reel") ? "reel" : "p"}/${m[2]}/embed/`;
  } else if ((m = url.match(/tiktok\.com\/(?:@[\w.-]+\/video|embed(?:\/v2)?|player\/v1)\/(\d+)/))) {
    rede = "TikTok";
    social = `https://www.tiktok.com/player/v1/${m[1]}`;
  }
  if (social) {
    return `<figure class="video vertical social ${rede.toLowerCase()}" data-src="${esc(social)}"><button type="button" class="video-play" data-titulo="Vídeo do ${rede}"><span class="video-play-titulo">Assistir no ${rede}</span><span class="video-play-aviso">Ao clicar, o vídeo é carregado do ${rede}, que pode usar cookies.</span></button><a class="video-link" href="${esc(urlSegura(url))}" target="_blank" rel="noopener">Abrir no ${rede}</a></figure>`;
  }
  if (!src) return `<p><a href="${esc(urlSegura(url))}" target="_blank" rel="noopener">Assistir ao vídeo</a></p>`;
  return `<figure class="video${vertical ? " vertical" : ""}"><iframe src="${esc(src)}" title="Vídeo" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></figure>`;
}

function markdown(md) {
  const linhas = md.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let i = 0;
  const vazio = (l) => /^\s*$/.test(l);
  const inicioDeBloco = (l) => /^(::video\s|#{1,6}\s|>\s?|\s*[-*+]\s|\s*\d+[.)]\s|```|(\*\s*){3,}$|(-\s*){3,}$)/.test(l);
  while (i < linhas.length) {
    const l = linhas[i];
    if (vazio(l)) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/))) {
      const n = Math.min(Math.max(m[1].length, 2), 4); // o título do artigo já é o h1
      html.push(`<h${n}>${inline(m[2])}</h${n}>`); i++; continue;
    }
    if (/^((\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/.test(l.trim())) { html.push("<hr>"); i++; continue; }
    if ((m = l.trim().match(/^::video\s+(\S+)$/))) { html.push(video(m[1])); i++; continue; }
    if (l.startsWith("```")) {
      const codigo = []; i++;
      while (i < linhas.length && !linhas[i].startsWith("```")) codigo.push(linhas[i++]);
      i++; html.push(`<pre><code>${esc(codigo.join("\n"))}</code></pre>`); continue;
    }
    if (/^>\s?/.test(l)) {
      const bloco = [];
      while (i < linhas.length && /^>\s?/.test(linhas[i])) bloco.push(linhas[i++].replace(/^>\s?/, ""));
      html.push(`<blockquote>${markdown(bloco.join("\n"))}</blockquote>`); continue;
    }
    if ((m = l.match(/^\s*([-*+]|\d+[.)])\s+/))) {
      const ordenada = /\d/.test(m[1]);
      const itens = [];
      const mesmoTipo = (x) => (ordenada ? /^\s*\d+[.)]\s+/ : /^\s*[-*+]\s+/).test(x);
      while (i < linhas.length && mesmoTipo(linhas[i])) {
        let item = linhas[i++].replace(/^\s*([-*+]|\d+[.)])\s+/, "");
        while (i < linhas.length && /^\s{2,}\S/.test(linhas[i]) && !/^\s*([-*+]|\d+[.)])\s+/.test(linhas[i])) item += " " + linhas[i++].trim();
        itens.push(`<li>${inline(item)}</li>`);
        if (i < linhas.length && vazio(linhas[i]) && i + 1 < linhas.length && mesmoTipo(linhas[i + 1])) i++;
      }
      const tag = ordenada ? "ol" : "ul";
      html.push(`<${tag}>${itens.join("")}</${tag}>`); continue;
    }
    const par = [];
    while (i < linhas.length && !vazio(linhas[i]) && !(par.length && inicioDeBloco(linhas[i]))) par.push(linhas[i++]);
    const conteudo = inline(par.join("\n"));
    html.push(/^<img [^>]+>$/.test(conteudo) ? `<figure>${conteudo}</figure>` : `<p>${conteudo}</p>`);
  }
  return html.join("\n");
}

// ---------- Datas ----------

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
function data(valor) {
  // Aceita o formato do painel (2026-12-28T15:26) e o brasileiro (28/12/2026 ou 28/12/2026T15:26).
  const m = /^(\d{2})\/(\d{2})\/(\d{4})(?:[T ](\d{2}):(\d{2}))?$/.exec(String(valor ?? "").trim());
  if (m) valor = `${m[3]}-${m[2]}-${m[1]}T${m[4] || "12"}:${m[5] || "00"}:00-03:00`;
  // Data do painel sem fuso (2026-12-28T15:26): é horário de Brasília.
  else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(String(valor ?? "").trim())) valor = `${String(valor).trim()}-03:00`;
  const d = new Date(valor);
  if (isNaN(d)) return null;
  // Usa o horário de Brasília para não "voltar um dia" em publicações à noite.
  const br = new Date(d.getTime() - 3 * 3600 * 1000);
  return {
    iso: br.toISOString().slice(0, 10),
    extenso: `${br.getUTCDate()} de ${MESES[br.getUTCMonth()]} de ${br.getUTCFullYear()}`,
    completo: d.toISOString(),
  };
}

// ---------- Moldura das páginas (mesmo topo e rodapé do site) ----------

function pagina({ titulo, descricao, caminho, tipo = "website", imagem, conteudo, extraHead = "" }) {
  const url = SITE + caminho;
  const og = imagem ? (imagem.startsWith("http") ? imagem : SITE + imagem) : `${SITE}/assets/img/og-imagem.jpg`;
  return `<!doctype html><html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self'; frame-src https://www.youtube-nocookie.com https://player.vimeo.com https://www.instagram.com https://www.tiktok.com; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<meta name="theme-color" content="#1a110c">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/img/favicon-192.png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Danielle Custodio Advocacia">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:image" content="${esc(og)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/fonts/libre-caslon-text-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/fontes.css">
<link rel="stylesheet" href="/assets/css/estilo.css">
<link rel="stylesheet" href="/assets/css/artigos.css?v=1.15.0">
${extraHead}</head>
<body>

<header class="top">
  <div class="wrap">
    <a class="brand" href="/" aria-label="Danielle Custodio Advocacia, página inicial">
      <img class="logo-img" src="/assets/img/logo.png" alt="">
    </a>
    <nav class="links" aria-label="Seções">
      <a href="/#sobre">Sobre</a>
      <a href="/#areas">Áreas</a>
      <a href="/artigos/">Artigos</a>
      <a href="/#duvidas">Dúvidas</a>
      <a class="btn" href="/#contato">Agendar consulta</a>
    </nav>
  </div>
</header>

<main>
${conteudo}
</main>

<footer>
  <div class="wrap">
    <div class="row"><span class="marca-rodape"><img class="logo-rodape" src="/assets/img/logo-rodape.png" alt="Danielle Custodio Advocacia" loading="lazy"><img class="logo-rodape-txt" src="/assets/img/logo-rodape-texto.png" alt="" loading="lazy"></span><span class="direitos">Danielle Custodio · OAB/RS 136.865 · <a href="/politica-de-privacidade">Política de privacidade</a> · Atendimento 100% online</span></div>
  </div>
</footer>

<script>
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest(".video-play");
  if (!b) return;
  var f = b.parentNode, i = document.createElement("iframe");
  i.src = f.getAttribute("data-src");
  i.title = b.getAttribute("data-titulo");
  i.allow = "encrypted-media; fullscreen; picture-in-picture";
  i.setAttribute("allowfullscreen", "");
  f.replaceChildren(i);
});
</script>
</body>
</html>
`;
}

// ---------- Geração ----------

function carregarArtigos() {
  if (!existsSync(ENTRADA)) return [];
  const artigos = [];
  for (const arquivo of readdirSync(ENTRADA).filter((f) => f.endsWith(".md")).sort()) {
    const { dados, corpo } = lerArquivo(readFileSync(join(ENTRADA, arquivo), "utf8"));
    if (dados.rascunho === true) continue;
    const limpar = (t) => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
    let slug = limpar(basename(arquivo, ".md"));
    // Arquivos criados antes da correção do painel têm nome gigante ("map-..."): usa o título.
    if ((slug.startsWith("map-") || slug.length > 90) && dados.titulo) slug = limpar(dados.titulo).slice(0, 80).replace(/-+$/, "");
    while (artigos.some((a) => a.slug === slug)) slug += "-2";
    const d = data(dados.data);
    if (!slug || !dados.titulo || !d) {
      console.warn(`Ignorado (falta título ou data): ${arquivo}`);
      continue;
    }
    const resumo = (dados.resumo || corpo.replace(/[#*_>`\[\]!()-]/g, "").replace(/\s+/g, " ").trim()).slice(0, 220);
    const origem = /^https?:\/\//i.test(String(dados.origem || "").trim()) ? String(dados.origem).trim() : "";
    artigos.push({ slug, titulo: dados.titulo, resumo, capa: dados.capa || "", capaAlt: dados.capa_alt || "", origem, data: d, html: markdown(corpo) });
  }
  return artigos.sort((a, b) => b.data.completo.localeCompare(a.data.completo));
}

function paginaArtigo(a) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.titulo,
    description: a.resumo,
    datePublished: a.data.completo,
    inLanguage: "pt-BR",
    mainEntityOfPage: `${SITE}/artigos/${a.slug}`,
    author: { "@type": "Person", name: "Danielle Custodio", jobTitle: "Advogada, OAB/RS 136.865" },
    publisher: { "@type": "LegalService", name: "Danielle Custodio Advocacia", url: SITE },
    ...(a.capa ? { image: a.capa.startsWith("http") ? a.capa : SITE + a.capa } : {}),
  };
  const capa = a.capa ? `\n      <figure class="artigo-capa"><img src="${esc(a.capa)}" alt="${esc(a.capaAlt)}"></figure>` : "";
  return pagina({
    titulo: `${a.titulo} | Danielle Custodio Advocacia`,
    descricao: a.resumo,
    caminho: `/artigos/${a.slug}`,
    tipo: "article",
    imagem: a.capa,
    extraHead: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n`,
    conteudo: `  <article class="sec artigo">
    <div class="wrap">
      <a class="voltar" href="/artigos/">← Todos os artigos</a>
      <header class="artigo-topo">
        <span class="kicker">Artigo</span>
        <h1>${esc(a.titulo)}</h1>
        <p class="artigo-meta">Por Danielle Custodio · <time datetime="${a.data.iso}">${a.data.extenso}</time></p>
      </header>${capa}
      <div class="artigo-corpo">
${a.html}
      </div>
${a.origem ? `      <p class="artigo-origem">Publicado originalmente em <a href="${esc(a.origem)}" target="_blank" rel="noopener">${esc(dominio(a.origem))}</a>.</p>\n` : ""}      <aside class="artigo-autora" aria-label="Sobre a autora">
        <img src="/assets/img/sobre-retrato.webp" alt="" width="80" height="80" loading="lazy">
        <div>
          <span class="kicker">Sobre a autora</span>
          <strong>Danielle Custodio</strong>
          <p>Advogada · OAB/RS&nbsp;136.865 · Direito Digital e Direito Gamer</p>
        </div>
      </aside>
      <aside class="artigo-contato" aria-label="Contato">
        <p><strong>Este conteúdo é informativo e não substitui uma consulta.</strong> Cada caso é analisado individualmente.</p>
        <a class="btn" href="${esc(WHATSAPP)}" target="_blank" rel="noopener">Falar pelo WhatsApp</a>
      </aside>
    </div>
  </article>`,
  });
}

function dominio(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
}

function cartao(a, h = "h2") {
  return `        <li class="cartao-artigo">
          <div class="cartao-capa">${a.capa ? `<img src="${esc(a.capa)}" alt="" loading="lazy" decoding="async">` : `<span aria-hidden="true">DC</span>`}</div>
          <div class="cartao-texto">
          <time datetime="${a.data.iso}">${a.data.extenso}</time>
          <${h}><a href="/artigos/${a.slug}">${esc(a.titulo)}</a></${h}>
          <p>${esc(a.resumo)}</p>
          <span class="ler" aria-hidden="true">Ler artigo →</span>
          </div>
        </li>`;
}

function paginaLista(artigos) {
  const itens = artigos.length
    ? `<ul class="lista-artigos">
${artigos.map((a) => cartao(a)).join("\n")}
      </ul>`
    : `<p class="sem-artigos">Os primeiros artigos chegam em breve.</p>`;
  return pagina({
    titulo: "Artigos | Danielle Custodio Advocacia",
    descricao: "Artigos sobre Direito Digital e Direito Gamer: contas banidas, golpes digitais, contratos de criadores de conteúdo e proteção de dados.",
    caminho: "/artigos/",
    conteudo: `  <section class="sec artigos">
    <div class="wrap">
      <div class="sec-head">
        <span class="kicker">Artigos</span>
        <h1>Direito digital, explicado com clareza</h1>
        <p>Artigos sobre direito digital e direito gamer escritos pela Dra. Danielle Custodio.</p>
      </div>
      ${itens}
    </div>
  </section>`,
  });
}

function sitemap(artigos) {
  const urls = [
    ...PAGINAS_FIXAS.map(([c, d]) => [SITE + c, d]),
    ...artigos.map((a) => [`${SITE}/artigos/${a.slug}`, a.data.iso]),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${d}</lastmod>\n  </url>`).join("\n")}
</urlset>
`;
}

const artigos = carregarArtigos();
rmSync(SAIDA, { recursive: true, force: true });
mkdirSync(SAIDA, { recursive: true });
writeFileSync(join(SAIDA, "index.html"), paginaLista(artigos));
for (const a of artigos) writeFileSync(join(SAIDA, `${a.slug}.html`), paginaArtigo(a));
if (process.env.SEM_SITEMAP !== "1") writeFileSync(join(RAIZ, "sitemap.xml"), sitemap(artigos));

// Página inicial: os 3 artigos mais novos entre os marcadores <!-- artigos-recentes --> e <!-- /artigos-recentes -->.
const INICIAL = join(RAIZ, "index.html");
if (existsSync(INICIAL)) {
  const html = readFileSync(INICIAL, "utf8");
  const marca = /(<!-- artigos-recentes[^>]*-->)[\s\S]*?(\n\s*<!-- \/artigos-recentes -->)/;
  if (marca.test(html)) {
    const recentes = artigos.slice(0, 3);
    const bloco = recentes.length
      ? `\n      <ul class="lista-artigos">\n${recentes.map((a) => cartao(a, "h3")).join("\n")}\n      </ul>`
      : `\n      <p class="sem-artigos">Os primeiros artigos chegam em breve.</p>`;
    writeFileSync(INICIAL, html.replace(marca, (_, a, b) => a + bloco + b));
  }
}
console.log(`Artigos gerados: ${artigos.length}`);

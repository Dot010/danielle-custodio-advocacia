(function () {
  var KEY = "dc-inventario";
  var boxes = Array.prototype.slice.call(document.querySelectorAll("#slots input"));
  var count = document.getElementById("count"), barra = document.getElementById("barra");
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } }
  function save() { var s = {}; boxes.forEach(function (b) { s[b.id] = b.checked; }); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function render() {
    var n = boxes.filter(function (b) { return b.checked; }).length;
    count.textContent = n + " de 6";
    barra.style.width = (n / 6 * 100) + "%";
  }
  var st = load();
  boxes.forEach(function (b) { if (st[b.id]) b.checked = true; b.addEventListener("change", function () { save(); render(); }); });
  render();

  var form = document.getElementById("msgform"), out = document.getElementById("out");
  var outtext = document.getElementById("outtext"), ok = document.getElementById("okmsg");
  var wabtn = document.getElementById("wabtn");
  var numero = form.getAttribute("data-whatsapp");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var nome = document.getElementById("f-nome").value.trim();
    var tipo = document.getElementById("f-tipo").value;
    var plat = document.getElementById("f-plat").value.trim();
    var relato = document.getElementById("f-relato").value.trim();
    outtext.textContent =
      "Olá, Dra. Danielle. Meu nome é " + nome + ".\n" +
      "Assunto: " + tipo + (plat ? " (" + plat + ")" : "") + ".\n" +
      (relato ? "\n" + relato + "\n" : "") +
      "\nGostaria de agendar uma consulta.";
    out.hidden = false; ok.textContent = "";
    var link = "https://wa.me/" + numero + "?text=" + encodeURIComponent(outtext.textContent);
    wabtn.href = link;
    // Se o navegador bloquear a nova aba, o botão "Abrir no WhatsApp" continua disponível.
    window.open(link, "_blank", "noopener");
  });
  document.getElementById("copybtn").addEventListener("click", function () {
    var t = outtext.textContent;
    function fallback() {
      var r = document.createRange(); r.selectNodeContents(outtext);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      ok.textContent = "Texto selecionado. Use Ctrl+C.";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { ok.textContent = "Mensagem copiada."; }, fallback);
    } else { fallback(); }
  });
})();

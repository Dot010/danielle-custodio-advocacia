(function () {
  var reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ----- Tela PRESS START -----
  var tela = document.getElementById("press-start");
  if (tela) {
    if (reduzir) {
      tela.remove();
    } else {
      var blocos = tela.querySelectorAll(".ps-barra i"), n = 0, saiu = false;
      var sair = function () {
        if (saiu) return;
        saiu = true;
        clearInterval(t);
        tela.classList.add("saindo");
        setTimeout(function () { tela.remove(); }, 400);
      };
      var t = setInterval(function () {
        if (n < blocos.length) blocos[n++].classList.add("on");
        else sair();
      }, 90);
      tela.querySelector(".ps-pular").addEventListener("click", sair);
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") sair(); });
    }
  }

  // ----- Entrada suave ao rolar -----
  if (reduzir || !("IntersectionObserver" in window)) return;
  var alvos = document.querySelectorAll(".area, .guia-card, .ig-post, .sec-head h2");
  var grupos = new Set();
  alvos.forEach(function (el) { el.classList.add("revelar"); grupos.add(el.parentElement); });
  // Observa o bloco que contém os itens e mostra um por um.
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll(":scope > .revelar").forEach(function (el, i) {
        el.style.transitionDelay = Math.min(i * 80, 400) + "ms";
        el.classList.add("visivel");
      });
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  grupos.forEach(function (g) { io.observe(g); });
})();

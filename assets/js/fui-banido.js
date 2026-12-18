// Checklist de provas: guarda os itens marcados só no navegador de quem usa.
(function () {
  var K = "sosban-provas", boxes = Array.prototype.slice.call(document.querySelectorAll(".check input"));
  var st = {}; try { st = JSON.parse(localStorage.getItem(K) || "{}"); } catch (e) {}
  boxes.forEach(function (b) {
    if (st[b.id]) b.checked = true;
    b.addEventListener("change", function () { st[b.id] = b.checked; try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} });
  });
})();

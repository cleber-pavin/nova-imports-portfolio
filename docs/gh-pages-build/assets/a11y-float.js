/* Controla o botão flutuante de acessibilidade para que ele
   não permaneça sobre controles durante a rolagem.
   Não altera a estrutura interna do widget: apenas observa a rolagem
   e alterna uma classe no elemento raiz. */
(function () {
  var raiz = document.documentElement;
  var temporizador;
  var ATRASO_EXIBICAO = 220; // ms após parar de rolar

  function widgetEmUso() {
    var painel = document.getElementById("a11y-panel");
    if (painel) return true; // painel aberto
    var ativo = document.activeElement;
    return !!(ativo && ativo.classList && ativo.classList.contains("a11y-trigger"));
  }

  function aoRolar() {
    if (widgetEmUso()) return;
    raiz.classList.add("a11y-float-hidden");
    clearTimeout(temporizador);
    temporizador = setTimeout(function () {
      if (!widgetEmUso()) raiz.classList.remove("a11y-float-hidden");
    }, ATRASO_EXIBICAO);
  }

  // Passivo para não impactar desempenho de rolagem.
  window.addEventListener("scroll", aoRolar, { passive: true });
})();

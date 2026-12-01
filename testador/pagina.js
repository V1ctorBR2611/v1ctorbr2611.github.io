// Torne-se um testador: o formulário monta a mensagem do WhatsApp já com o e-mail digitado.
(function () {
  'use strict';
  // ícones dos jogos em teste distribuídos no anel, seja quantos forem
  var icones = document.querySelectorAll('.tt-icones li');
  Array.prototype.forEach.call(icones, function (li, i) { li.style.setProperty('--i', i); li.style.setProperty('--n', icones.length); });

  var NUMERO = '5521994460236';
  var form = document.querySelector('.tt-form');
  var campo = document.getElementById('tt-email');
  var aviso = form.querySelector('.tt-aviso');
  var valido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  form.setAttribute('novalidate', '');
  campo.addEventListener('input', function () { campo.removeAttribute('aria-invalid'); aviso.textContent = ''; });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var email = campo.value.trim();
    if (!valido.test(email)) {
      campo.setAttribute('aria-invalid', 'true');
      aviso.textContent = 'Digite o e-mail da sua conta Google, por exemplo voce@gmail.com.';
      campo.focus();
      return;
    }
    var texto = 'Olá, Victor! Quero ser testador dos seus jogos. Meu e-mail da Play Store é: ' + email;
    window.open('https://wa.me/' + NUMERO + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  });
})();
